import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, IsNull, Repository } from 'typeorm';
import { CreateCommandeDto } from './dto/create-commande.dto.js';
import { UpdateCommandeDto } from './dto/update-commande.dto.js';
import { Commande, StatutCommande } from './entities/commande.entity.js';
import { Adresse } from '../adresses/entities/adresse.entity.js';
import { Commerce } from '../commerces/entities/commerce.entity.js';
import { Produit } from '../produits/entities/produit.entity.js';
import { LigneCommande } from '../lignes-commande/entities/lignes-commande.entity.js';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import type { UtilisateurConnecte } from '../auth/utilisateur-connecte.js';

const { EN_ATTENTE, ACCEPTEE, EN_LIVRAISON, LIVREE, ANNULEE } = StatutCommande;

// Qui peut faire passer une commande de quel statut à quel statut.
// (L'admin peut tout faire ; chacun doit en plus être concerné par la commande.)
const TRANSITIONS: Partial<
  Record<Role, Partial<Record<StatutCommande, StatutCommande[]>>>
> = {
  [Role.CLIENT]: { [EN_ATTENTE]: [ANNULEE] },
  [Role.COMMERCE]: { [EN_ATTENTE]: [ACCEPTEE, ANNULEE] },
  [Role.LIVREUR]: { [ACCEPTEE]: [EN_LIVRAISON], [EN_LIVRAISON]: [LIVREE] },
};

@Injectable()
export class CommandesService {
  constructor(
    @InjectRepository(Commande)
    private readonly commandeRepo: Repository<Commande>,
    @InjectRepository(Adresse)
    private readonly adresseRepo: Repository<Adresse>,
    @InjectRepository(Commerce)
    private readonly commerceRepo: Repository<Commerce>,
    @InjectRepository(Produit)
    private readonly produitRepo: Repository<Produit>,
  ) {}

  async create(dto: CreateCommandeDto, utilisateur: UtilisateurConnecte) {
    // On ne livre qu'à une de ses propres adresses
    const adresse = await this.adresseRepo.findOneBy({ id: dto.adresseId });
    if (!adresse) {
      throw new NotFoundException(`Adresse ${dto.adresseId} introuvable`);
    }
    if (adresse.clientId !== utilisateur.sub) {
      throw new ForbiddenException('Cette adresse ne vous appartient pas');
    }

    const commerce = await this.commerceRepo.findOneBy({ id: dto.commerceId });
    if (!commerce) {
      throw new NotFoundException(`Commerce ${dto.commerceId} introuvable`);
    }

    // Les produits doivent exister, être disponibles et venir de CE commerce
    const ids = [...new Set(dto.lignes.map((l) => l.produitId))];
    const produits = await this.produitRepo.findBy({
      id: In(ids),
      commerce: { id: dto.commerceId },
    });
    const parId = new Map(produits.map((p) => [p.id, p]));
    for (const id of ids) {
      const produit = parId.get(id);
      if (!produit) {
        throw new BadRequestException(
          `Produit ${id} introuvable dans le commerce ${dto.commerceId}`,
        );
      }
      if (!produit.disponible) {
        throw new BadRequestException(`Produit ${id} indisponible`);
      }
    }

    // Prix lus en base, total calculé ici : le client ne choisit pas ses prix
    const lignes = dto.lignes.map((l) => {
      const produit = parId.get(l.produitId)!;
      return {
        produit,
        quantite: l.quantite,
        prixUnitaire: produit.prix,
      } as LigneCommande;
    });
    const total = lignes.reduce((s, l) => s + l.prixUnitaire * l.quantite, 0);

    return this.commandeRepo.save(
      this.commandeRepo.create({
        clientId: utilisateur.sub,
        commerceId: dto.commerceId,
        adresseId: dto.adresseId,
        paiement: dto.paiement ?? 'cash',
        total,
        lignes,
      }),
    );
  }

  // Chacun ne voit que les commandes qui le concernent
  findAll(utilisateur: UtilisateurConnecte) {
    const filtres: Record<Role, FindOptionsWhere<Commande> | undefined> = {
      [Role.ADMIN]: undefined,
      [Role.CLIENT]: { clientId: utilisateur.sub },
      [Role.COMMERCE]: { commerce: { proprietaireId: utilisateur.sub } },
      [Role.LIVREUR]: { livreurId: utilisateur.sub },
    };
    return this.commandeRepo.find({
      where: filtres[utilisateur.role],
      order: { creeLe: 'DESC' },
    });
  }

  async findOne(id: number, utilisateur: UtilisateurConnecte) {
    await this.commandeConcernee(id, utilisateur); // 403 / 404
    // Détail complet : boutique, adresse (pour la carte) et lignes avec le nom des produits
    return this.commandeRepo.findOneOrFail({
      where: { id },
      relations: { commerce: true, adresse: true, lignes: { produit: true } },
    });
  }

  async update(
    id: number,
    dto: UpdateCommandeDto,
    utilisateur: UtilisateurConnecte,
  ) {
    const commande = await this.commandeConcernee(id, utilisateur);
    if (utilisateur.role !== Role.ADMIN) {
      const permis = TRANSITIONS[utilisateur.role]?.[commande.statut] ?? [];
      if (!permis.includes(dto.statut)) {
        throw new ForbiddenException(
          `Vous ne pouvez pas passer cette commande de « ${commande.statut} » à « ${dto.statut} »`,
        );
      }
    }
    commande.statut = dto.statut;
    return this.commandeRepo.save(commande);
  }

  // Commandes que la boutique a acceptées et qu'aucun livreur n'a encore prises
  findDisponibles() {
    return this.commandeRepo.find({
      where: { statut: ACCEPTEE, livreurId: IsNull() },
      relations: { commerce: true, adresse: true },
      order: { creeLe: 'ASC' }, // les plus anciennes d'abord
    });
  }

  // Le livreur connecté prend la commande en charge.
  // Une seule requête UPDATE … WHERE "livreurId" IS NULL : si deux livreurs
  // cliquent en même temps, la base n'en laisse passer qu'un.
  async prendreEnCharge(id: number, livreur: UtilisateurConnecte) {
    const { affected } = await this.commandeRepo.update(
      { id, statut: ACCEPTEE, livreurId: IsNull() },
      { livreurId: livreur.sub },
    );
    if (!affected) {
      // Rien n'a changé : on cherche pourquoi, pour un message clair
      const commande = await this.commandeRepo.findOneBy({ id });
      if (!commande) throw new NotFoundException(`Commande ${id} introuvable`);
      if (commande.livreurId !== null) {
        throw new ConflictException('Un autre livreur a déjà pris cette commande');
      }
      throw new ConflictException(
        `Commande « ${commande.statut} » : seule une commande acceptée par la boutique peut être prise`,
      );
    }
    return this.commandeRepo.findOneByOrFail({ id });
  }

  // Seul le livreur attribué envoie sa position, et seulement pendant la course
  async verifierLivreurEnCourse(id: number, livreur: UtilisateurConnecte) {
    const commande = await this.commandeRepo.findOneBy({ id });
    if (!commande) throw new NotFoundException(`Commande ${id} introuvable`);
    if (livreur.role !== Role.LIVREUR || commande.livreurId !== livreur.sub) {
      throw new ForbiddenException("Vous n'êtes pas le livreur de cette commande");
    }
    if (commande.statut !== ACCEPTEE && commande.statut !== EN_LIVRAISON) {
      throw new ConflictException(`Commande « ${commande.statut} » : pas de course en cours`);
    }
    return commande;
  }

  // Réservé à l'admin (vérifié par @Roles sur la route)
  async remove(id: number): Promise<void> {
    const result = await this.commandeRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Commande ${id} introuvable`);
    }
  }

  // Charge la commande et vérifie que le compte connecté y est mêlé :
  // son client, le propriétaire de la boutique, son livreur, ou un admin.
  // Public : le suivi GPS (SuiviGateway) s'en sert aussi.
  async commandeConcernee(id: number, utilisateur: UtilisateurConnecte) {
    const commande = await this.commandeRepo.findOne({
      where: { id },
      relations: { commerce: true, adresse: true },
    });
    if (!commande) throw new NotFoundException(`Commande ${id} introuvable`);

    const concerne: Record<Role, boolean> = {
      [Role.ADMIN]: true,
      [Role.CLIENT]: commande.clientId === utilisateur.sub,
      [Role.COMMERCE]: commande.commerce.proprietaireId === utilisateur.sub,
      [Role.LIVREUR]: commande.livreurId === utilisateur.sub,
    };
    if (!concerne[utilisateur.role]) {
      throw new ForbiddenException('Cette commande ne vous concerne pas');
    }
    return commande;
  }
}
