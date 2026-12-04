import { IsEnum } from 'class-validator';
import { StatutCommande } from '../entities/commande.entity.js';

// Une commande passée ne se réécrit pas : on ne fait qu'avancer son statut.
// Qui a le droit de passer à quel statut : voir CommandesService.update.
export class UpdateCommandeDto {
  @IsEnum(StatutCommande)
  statut: StatutCommande;
}
