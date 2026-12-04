import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CommandesService } from './commandes.service.js';
import { CommandesController } from './commandes.controller.js';
import { Commande } from './entities/commande.entity.js';
import { Adresse } from '../adresses/entities/adresse.entity.js';
import { Commerce } from '../commerces/entities/commerce.entity.js';
import { Produit } from '../produits/entities/produit.entity.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Commande, Adresse, Commerce, Produit]),
    AuthModule,
  ],
  controllers: [CommandesController],
  providers: [CommandesService],
  exports: [CommandesService], // utilisé par le suivi GPS
})
export class CommandesModule {}
