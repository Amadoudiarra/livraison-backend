import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import { ROLES_KEY } from './roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Lire l'étiquette @Roles posée sur la route
    const rolesAutorises = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!rolesAutorises) return true; // pas d'étiquette : tout le monde passe

    // L'AuthGuard est passé avant nous et a rangé le contenu du jeton ici
    const { utilisateur } = context
      .switchToHttp()
      .getRequest<{ utilisateur: { role: Role } }>();

    if (!rolesAutorises.includes(utilisateur.role)) {
      throw new ForbiddenException('Accès réservé');
    }
    return true;
  }
}
