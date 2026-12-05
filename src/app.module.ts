import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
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
import { optionsBaseDeDonnees } from './database.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // useFactory : lu après ConfigModule, donc avec les variables de .env
    TypeOrmModule.forRootAsync({
      useFactory: () => ({ ...optionsBaseDeDonnees(), autoLoadEntities: true }),
    }),
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    // Limite par adresse IP : 100 requêtes par minute et par route.
    // /auth/connexion et /auth/inscription sont plus strictes (voir AuthController).
    ThrottlerModule.forRoot({ throttlers: [{ ttl: 60_000, limit: 100 }] }),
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
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
