import { join } from 'node:path';
import type { PostgresDataSourceOptions } from 'typeorm/driver/postgres/PostgresDataSourceOptions.js';

// Réglages de la base, partagés par l'app (app.module.ts) et par la CLI TypeORM (data-source.ts).
//
// synchronize est désactivé : il modifiait les tables tout seul au démarrage et pouvait
// supprimer des colonnes (et leurs données). Le schéma évolue maintenant par migrations :
//   1. modifier une entité
//   2. npm run migration:generate --name=CeQuiChange   (écrit src/migrations/…-CeQuiChange.ts)
//   3. relire le SQL généré, puis le commiter
// Les migrations en attente s'appliquent toutes seules au démarrage (migrationsRun).
export const optionsBaseDeDonnees = (): PostgresDataSourceOptions => ({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  synchronize: false,
  // Fichiers compilés (dist/migrations) : ce fichier-ci est lui-même dans dist/ une fois compilé
  migrations: [join(import.meta.dirname, 'migrations', '*.js')],
  migrationsRun: true,
});
