import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';

// Contenu du jeton JWT, rangé sur la requête par l'AuthGuard
export interface UtilisateurConnecte {
  sub: number; // id de l'utilisateur
  role: Role;
}

// @UtilisateurCourant() dans une route donne le compte connecté
export const UtilisateurCourant = createParamDecorator(
  (_data: unknown, context: ExecutionContext): UtilisateurConnecte =>
    context.switchToHttp().getRequest<{ utilisateur: UtilisateurConnecte }>()
      .utilisateur,
);
