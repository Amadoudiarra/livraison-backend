import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { CommandesService } from './commandes.service.js';
import { CreateCommandeDto } from './dto/create-commande.dto.js';
import { UpdateCommandeDto } from './dto/update-commande.dto.js';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import { AuthGuard } from '../auth/guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import {
  UtilisateurCourant,
  type UtilisateurConnecte,
} from '../auth/utilisateur-connecte.js';

// Connexion obligatoire ; le service vérifie que la commande concerne le compte
@UseGuards(AuthGuard, RolesGuard)
@Controller('commandes')
export class CommandesController {
  constructor(private readonly commandesService: CommandesService) {}

  @Roles(Role.CLIENT)
  @Post()
  create(
    @Body() dto: CreateCommandeDto,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.commandesService.create(dto, utilisateur);
  }

  @Get()
  findAll(@UtilisateurCourant() utilisateur: UtilisateurConnecte) {
    return this.commandesService.findAll(utilisateur);
  }

  // Déclarée avant ':id', sinon "disponibles" serait lu comme un id
  @Roles(Role.LIVREUR)
  @Get('disponibles')
  findDisponibles() {
    return this.commandesService.findDisponibles();
  }

  @Roles(Role.LIVREUR)
  @Post(':id/prise-en-charge')
  prendreEnCharge(
    @Param('id', ParseIntPipe) id: number,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.commandesService.prendreEnCharge(id, utilisateur);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.commandesService.findOne(id, utilisateur);
  }

  // Changer le statut (accepter, annuler, livrer…)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCommandeDto,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.commandesService.update(id, dto, utilisateur);
  }

  // Une commande est un historique : seul l'admin la supprime.
  // Les autres l'annulent avec PATCH { "statut": "annulee" }.
  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.commandesService.remove(id);
  }
}
