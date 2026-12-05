import { HttpException } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  type OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import type { Namespace, Socket } from 'socket.io';
import { SessionService } from '../auth/session.service.js';
import type { UtilisateurConnecte } from '../auth/utilisateur-connecte.js';
import { CommandesService } from '../commandes/commandes.service.js';
import { ORIGINES_AUTORISEES } from '../origines.js';
import { PositionLivreurDto, SuivreDto, type PositionDiffusee } from './suivi.dto.js';

// Réponse renvoyée à l'émetteur (accusé de réception socket.io)
type Reponse<T = object> = ({ ok: true } & T) | { ok: false; erreur: string };

const salle = (commandeId: number) => `commande:${commandeId}`;

/**
 * Suivi GPS du livreur en direct, sur ws://…/suivi (socket.io).
 *
 * - Connexion : io(url + '/suivi', { auth: { jeton } }) ; sans jeton valide, on coupe.
 * - « suivre » { commandeId } : client, boutique, livreur ou admin de la commande
 *   rejoignent sa salle et reçoivent la dernière position connue.
 * - « position » { commandeId, latitude, longitude } : seul le livreur attribué,
 *   pendant la course ; la position est renvoyée à toute la salle (événement « position »).
 *
 * Les dernières positions sont gardées en mémoire : elles disparaissent au redémarrage
 * du serveur, et ne marchent qu'avec un seul serveur (sinon il faudra Redis).
 */
@WebSocketGateway({ namespace: 'suivi', cors: { origin: ORIGINES_AUTORISEES } })
export class SuiviGateway implements OnGatewayConnection {
  @WebSocketServer() private readonly serveur: Namespace;

  private readonly dernieres = new Map<number, PositionDiffusee>();

  constructor(
    private readonly sessionService: SessionService,
    private readonly commandesService: CommandesService,
  ) {}

  async handleConnection(socket: Socket): Promise<void> {
    try {
      const jeton = (socket.handshake.auth as { jeton?: unknown }).jeton;
      if (typeof jeton !== 'string') throw new Error();
      // Rôle relu en base, comme pour les routes HTTP
      socket.data.utilisateur = await this.sessionService.verifier(jeton);
    } catch {
      socket.emit('erreur', { message: 'Jeton manquant, invalide ou expiré' });
      socket.disconnect(true);
    }
  }

  @SubscribeMessage('suivre')
  suivre(
    @ConnectedSocket() socket: Socket,
    @MessageBody() corps: unknown,
  ): Promise<Reponse<{ position: PositionDiffusee | null }>> {
    return repondre(async () => {
      const { commandeId } = await valider(SuivreDto, corps);
      // Même règle que GET /commandes/:id : seuls les concernés
      await this.commandesService.commandeConcernee(commandeId, utilisateurDe(socket));
      await socket.join(salle(commandeId));
      return { position: this.dernieres.get(commandeId) ?? null };
    });
  }

  @SubscribeMessage('position')
  position(@ConnectedSocket() socket: Socket, @MessageBody() corps: unknown): Promise<Reponse> {
    return repondre(async () => {
      const { commandeId, latitude, longitude } = await valider(PositionLivreurDto, corps);
      await this.commandesService.verifierLivreurEnCourse(commandeId, utilisateurDe(socket));
      const position: PositionDiffusee = {
        commandeId,
        latitude,
        longitude,
        le: new Date().toISOString(),
      };
      this.dernieres.set(commandeId, position);
      this.serveur.to(salle(commandeId)).emit('position', position);
      return {};
    });
  }
}

function utilisateurDe(socket: Socket): UtilisateurConnecte {
  return socket.data.utilisateur as UtilisateurConnecte;
}

async function valider<T extends object>(Dto: new () => T, corps: unknown): Promise<T> {
  const instance = plainToInstance(Dto, corps ?? {});
  const erreurs = await validate(instance, { whitelist: true, forbidNonWhitelisted: true });
  if (erreurs.length) {
    throw new Error(erreurs.flatMap((e) => Object.values(e.constraints ?? {})).join(', '));
  }
  return instance;
}

// Transforme les erreurs (403, 404, validation…) en réponse lisible pour l'appli
async function repondre<T extends object>(action: () => Promise<T>): Promise<Reponse<T>> {
  try {
    return { ok: true, ...(await action()) };
  } catch (e) {
    const erreur =
      e instanceof HttpException || e instanceof Error ? e.message : 'Erreur inattendue';
    return { ok: false, erreur };
  }
}
