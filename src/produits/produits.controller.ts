import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ProduitsService } from './produits.service.js';
import { CreateProduitDto } from './dto/create-produit.dto.js';
import { UpdateProduitDto } from './dto/update-produit.dto.js';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import { AuthGuard } from '../auth/guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import {
  UtilisateurCourant,
  type UtilisateurConnecte,
} from '../auth/utilisateur-connecte.js';

@Controller('produits')
export class ProduitsController {
  constructor(private readonly produitsService: ProduitsService) {}

  // GET /produits/commerce/3 : les produits du commerce n°3
  @Get('commerce/:commerceId')
  findByCommerce(@Param('commerceId', ParseIntPipe) commerceId: number) {
    return this.produitsService.findByCommerce(commerceId);
  }

  // GET /produits/7 : un produit précis
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.produitsService.findOne(id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COMMERCE)
  @Post()
  create(
    @Body() dto: CreateProduitDto,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.produitsService.create(dto, utilisateur);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COMMERCE)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProduitDto,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.produitsService.update(id, dto, utilisateur);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COMMERCE)
  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.produitsService.remove(id, utilisateur);
  }
}
