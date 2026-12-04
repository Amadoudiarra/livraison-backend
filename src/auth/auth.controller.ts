import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { ConnexionDto } from './dto/connexion.dto.js';
import { InscriptionDto } from './dto/inscription.dto.js';
import { AuthGuard } from './guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /auth/inscription
  @Post('inscription')
  inscription(@Body() dto: InscriptionDto) {
    return this.authService.inscription(dto);
  }



  // POST /auth/connexion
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