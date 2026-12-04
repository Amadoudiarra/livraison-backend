import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { CommandesModule } from '../commandes/commandes.module.js';
import { SuiviGateway } from './suivi.gateway.js';

@Module({
  imports: [AuthModule, CommandesModule],
  providers: [SuiviGateway],
})
export class SuiviModule {}
