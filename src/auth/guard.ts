import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { SessionService } from './session.service.js';
import type { UtilisateurConnecte } from './utilisateur-connecte.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly sessionService: SessionService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Récupérer la requête HTTP
    const requete = context
      .switchToHttp()
      .getRequest<Request & { utilisateur?: UtilisateurConnecte }>();

    // Lire l'en-tête "Authorization: Bearer <jeton>"
    const [type, jeton] = requete.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !jeton) {
      throw new UnauthorizedException('Jeton manquant');
    }

    // Vérifier le jeton, puis relire le compte en base (rôle à jour).
    // Noter qui est l'utilisateur, pour que la route puisse le lire.
    requete.utilisateur = await this.sessionService.verifier(jeton);
    return true; // on laisse passer
  }
}
