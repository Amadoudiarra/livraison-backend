import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Utilisateur } from '../utilisateurs/entities/utilisateur.entity.js';
import type { UtilisateurConnecte } from './utilisateur-connecte.js';

// Vérifie un jeton et renvoie le compte tel qu'il est MAINTENANT en base.
// Le rôle n'est pas lu dans le jeton : un compte rétrogradé (ou supprimé)
// perd ses droits tout de suite, sans attendre l'expiration du jeton.
@Injectable()
export class SessionService {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(Utilisateur)
    private readonly utilisateurRepository: Repository<Utilisateur>,
  ) {}

  async verifier(jeton: string): Promise<UtilisateurConnecte> {
    let contenu: { sub: number };
    try {
      contenu = await this.jwtService.verifyAsync<{ sub: number }>(jeton);
    } catch {
      throw new UnauthorizedException('Jeton invalide ou expiré');
    }

    const utilisateur = await this.utilisateurRepository.findOne({
      where: { id: contenu.sub },
      select: { id: true, role: true },
    });
    if (!utilisateur) {
      throw new UnauthorizedException("Ce compte n'existe plus");
    }
    return { sub: utilisateur.id, role: utilisateur.role };
  }
}
