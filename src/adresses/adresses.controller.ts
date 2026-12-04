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
import { AdressesService } from './adresses.service.js';
import { CreateAdressDto } from './dto/create-adress.dto.js';
import { UpdateAdressDto } from './dto/update-adress.dto.js';
import { AuthGuard } from '../auth/guard.js';
import {
  UtilisateurCourant,
  type UtilisateurConnecte,
} from '../auth/utilisateur-connecte.js';

// Connexion obligatoire ; chacun ne voit et ne modifie que ses adresses (admin : toutes)
@UseGuards(AuthGuard)
@Controller('adresses')
export class AdressesController {
  constructor(private readonly adressesService: AdressesService) {}

  @Post()
  create(
    @Body() dto: CreateAdressDto,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.adressesService.create(dto, utilisateur);
  }

  @Get()
  findAll(@UtilisateurCourant() utilisateur: UtilisateurConnecte) {
    return this.adressesService.findAll(utilisateur);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.adressesService.findOne(id, utilisateur);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAdressDto,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.adressesService.update(id, dto, utilisateur);
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @UtilisateurCourant() utilisateur: UtilisateurConnecte,
  ) {
    return this.adressesService.remove(id, utilisateur);
  }
}
