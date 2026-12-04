import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CommercesModule } from './commerces/commerces.module.js';
import { ProduitsModule } from './produits/produits.module.js';
import { UtilisateursModule } from './utilisateurs/utilisateurs.module.js';
import { AdressesModule } from './adresses/adresses.module.js';
import { CommandesModule } from './commandes/commandes.module.js';
import { SuiviModule } from './suivi/suivi.module.js';
import { LignesCommandeModule } from './lignes-commande/lignes-commande.module.js';
import { AuthModule } from './auth/auth.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: true,
    }),
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    CommercesModule,
    ProduitsModule,
    UtilisateursModule,
    AdressesModule,
    CommandesModule,
    SuiviModule,
    LignesCommandeModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
