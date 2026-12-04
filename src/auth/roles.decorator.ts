import { SetMetadata } from '@nestjs/common';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';

export const ROLES_KEY = 'roles';
// @Roles(Role.COMMERCE, Role.ADMIN) colle cette liste sur la route
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);