import { ForbiddenException } from '@nestjs/common';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import type { UtilisateurConnecte } from '../auth/utilisateur-connecte.js';
import type { Commerce } from './entities/commerce.entity.js';

// L'admin peut tout faire ; un compte commerce seulement sur ses propres boutiques
export function verifierProprietaire(
  commerce: Pick<Commerce, 'id' | 'proprietaireId'>,
  utilisateur: UtilisateurConnecte,
): void {
  if (utilisateur.role === Role.ADMIN) return;
  if (commerce.proprietaireId !== utilisateur.sub) {
    throw new ForbiddenException(
      `Le commerce ${commerce.id} n'appartient pas à votre compte`,
    );
  }
}
