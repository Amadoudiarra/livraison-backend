import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommercesService } from './commerces.service.js';
import { CommercesController } from './commerces.controller.js';
import { Commerce } from './entities/commerce.entity.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Commerce]), AuthModule],
  controllers: [CommercesController],
  providers: [CommercesService],
})
export class CommercesModule {}
