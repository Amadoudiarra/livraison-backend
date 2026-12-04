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
import { CommercesService } from './commerces.service.js';
import { CreateCommerceDto } from './dto/create-commerce.dto.js';
import { UpdateCommerceDto } from './dto/update-commerce.dto.js';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import { AuthGuard } from '../auth/guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import {
  UtilisateurCourant,
  type UtilisateurConnecte,
} from '../auth/utilisateur-connecte.js';

@Controller('commerces')
export class CommercesController {
  constructor(private readonly commercesService: CommercesService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COMMERCE)
  @Post()
  create(
    @Body() createCommerceDto: CreateCommerceDto,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.commercesService.create(createCommerceDto, utilisateur);
  }

  @Get()
  findAll() {
    return this.commercesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.commercesService.findOne(id);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COMMERCE)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCommerceDto: UpdateCommerceDto,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.commercesService.update(id, updateCommerceDto, utilisateur);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COMMERCE)
  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.commercesService.remove(id, utilisateur);
  }
}
