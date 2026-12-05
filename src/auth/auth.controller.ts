import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service.js';
import { ConnexionDto } from './dto/connexion.dto.js';
import { InscriptionDto } from './dto/inscription.dto.js';
import { AuthGuard } from './guard.js';

// 5 essais par minute et par IP sur l'inscription et la connexion :
// empêche de deviner un mot de passe en essayant des milliers de combinaisons,
// et de créer des comptes en masse.
const LIMITE_AUTH = { default: { limit: 5, ttl: 60_000 } };

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /auth/inscription
  @Throttle(LIMITE_AUTH)
  @Post('inscription')
  inscription(@Body() dto: InscriptionDto) {
    return this.authService.inscription(dto);
  }

  // POST /auth/connexion
  @Throttle(LIMITE_AUTH)
  @Post('connexion')
  @HttpCode(200)
  connexion(@Body() dto: ConnexionDto) {
    return this.authService.connexion(dto);
  }

  // GET /auth/profil : réservé aux utilisateurs connectés
  @Get('profil')
  @UseGuards(AuthGuard)
  profil(@Req() requete: { utilisateur: unknown }) {
    return requete.utilisateur;
  }
}
