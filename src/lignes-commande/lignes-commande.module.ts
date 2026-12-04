import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LigneCommande } from './entities/lignes-commande.entity.js';
import { LignesCommandeService } from './lignes-commande.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([LigneCommande])],
  providers: [LignesCommandeService],
})
export class LignesCommandeModule {}
