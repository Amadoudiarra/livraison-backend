import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { optionsBaseDeDonnees } from './database.js';

// Utilisé seulement par la CLI TypeORM (scripts migration:* du package.json),
// sur la version compilée : dist/data-source.js. L'app, elle, passe par app.module.ts.
if (existsSync('.env')) process.loadEnvFile('.env');

export default new DataSource({
  ...optionsBaseDeDonnees(),
  migrationsRun: false,
  entities: [join(import.meta.dirname, '**', '*.entity.js')],
});
