import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Récupérer la requête HTTP
    const requete = context
      .switchToHttp()
      .getRequest<Request & { utilisateur?: unknown }>();

    // Lire l'en-tête "Authorization: Bearer <jeton>"
    const [type, jeton] = requete.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !jeton) {
      throw new UnauthorizedException('Jeton manquant');
    }

    try {
      // Vérifier la signature et la date d'expiration
      const contenu = await this.jwtService.verifyAsync(jeton);
      // Noter qui est l'utilisateur, pour que la route puisse le lire
      requete.utilisateur = contenu;
    } catch {
      throw new UnauthorizedException('Jeton invalide ou expiré');
    }
    return true; // on laisse passer
  }
}