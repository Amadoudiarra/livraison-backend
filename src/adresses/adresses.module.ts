import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Adresse } from './entities/adresse.entity.js';
import { AdressesService } from './adresses.service.js';
import { AdressesController } from './adresses.controller.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Adresse]), AuthModule],
  controllers: [AdressesController],
  providers: [AdressesService],
})
export class AdressesModule {}
