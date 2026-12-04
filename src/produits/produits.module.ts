import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Produit } from './entities/produit.entity.js';
import { Commerce } from '../commerces/entities/commerce.entity.js';
import { ProduitsService } from './produits.service.js';
import { ProduitsController } from './produits.controller.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Produit, Commerce]), AuthModule],
  controllers: [ProduitsController],
  providers: [ProduitsService],
})
export class ProduitsModule {}
