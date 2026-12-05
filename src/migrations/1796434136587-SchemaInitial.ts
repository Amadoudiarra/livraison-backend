import { MigrationInterface, QueryRunner } from "typeorm";

export class SchemaInitial1796434136587 implements MigrationInterface {
    name = 'SchemaInitial1796434136587'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "utilisateur_role_enum" AS ENUM('client', 'livreur', 'commerce', 'admin')`);
        await queryRunner.query(`CREATE TABLE "utilisateur" ("id" SERIAL NOT NULL, "nom" character varying NOT NULL, "telephone" character varying NOT NULL, "motDePasse" character varying NOT NULL, "role" "utilisateur_role_enum" NOT NULL DEFAULT 'client', "creeLe" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_80273015241cbddf8152908bd5b" UNIQUE ("telephone"), CONSTRAINT "PK_838f0f99fe900e49ef050030443" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "commerce" ("id" SERIAL NOT NULL, "nom" character varying NOT NULL, "categorie" character varying NOT NULL, "quartier" character varying NOT NULL, "latitude" double precision, "longitude" double precision, "proprietaireId" integer, CONSTRAINT "PK_18731343cc862b903699fb5c02e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "adresse" ("id" SERIAL NOT NULL, "quartier" character varying NOT NULL, "repere" character varying, "latitude" double precision, "longitude" double precision, "clientId" integer, CONSTRAINT "PK_e4a65051a5719bbb343c2b8ea65" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "commande_statut_enum" AS ENUM('en_attente', 'acceptee', 'en_livraison', 'livree', 'annulee')`);
        await queryRunner.query(`CREATE TABLE "commande" ("id" SERIAL NOT NULL, "clientId" integer NOT NULL, "livreurId" integer, "commerceId" integer NOT NULL, "adresseId" integer NOT NULL, "statut" "commande_statut_enum" NOT NULL DEFAULT 'en_attente', "total" integer NOT NULL, "paiement" character varying NOT NULL DEFAULT 'cash', "creeLe" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_6eb4573cd6722e4b0aa8d414775" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "produit" ("id" SERIAL NOT NULL, "nom" character varying NOT NULL, "prix" integer NOT NULL, "disponible" boolean NOT NULL DEFAULT true, "commerceId" integer, CONSTRAINT "PK_279f55d8788586d6d2b5bc83c4d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "ligne_commande" ("id" SERIAL NOT NULL, "quantite" integer NOT NULL, "prixUnitaire" integer NOT NULL, "commandeId" integer, "produitId" integer, CONSTRAINT "PK_d37fa14b7f7f401eb4e36e19cb8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "commerce" ADD CONSTRAINT "FK_a9578a863254b738e36643e9a8c" FOREIGN KEY ("proprietaireId") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "adresse" ADD CONSTRAINT "FK_94d021a1a195fa1bfba575e909e" FOREIGN KEY ("clientId") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "commande" ADD CONSTRAINT "FK_05743bd4380661370076bb86fba" FOREIGN KEY ("clientId") REFERENCES "utilisateur"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "commande" ADD CONSTRAINT "FK_dc53f6c4f69ad7cf866c5ca030d" FOREIGN KEY ("livreurId") REFERENCES "utilisateur"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "commande" ADD CONSTRAINT "FK_56e8aba960194cd80a446ddf477" FOREIGN KEY ("commerceId") REFERENCES "commerce"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "commande" ADD CONSTRAINT "FK_fca7bf8280d73df043bb8920f8a" FOREIGN KEY ("adresseId") REFERENCES "adresse"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "produit" ADD CONSTRAINT "FK_d6a9bff34ad2e4258ff514b92f5" FOREIGN KEY ("commerceId") REFERENCES "commerce"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ligne_commande" ADD CONSTRAINT "FK_cc245d8196a251c78d20e32b383" FOREIGN KEY ("commandeId") REFERENCES "commande"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ligne_commande" ADD CONSTRAINT "FK_b88db61f5a31b596a2015443a2c" FOREIGN KEY ("produitId") REFERENCES "produit"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ligne_commande" DROP CONSTRAINT "FK_b88db61f5a31b596a2015443a2c"`);
        await queryRunner.query(`ALTER TABLE "ligne_commande" DROP CONSTRAINT "FK_cc245d8196a251c78d20e32b383"`);
        await queryRunner.query(`ALTER TABLE "produit" DROP CONSTRAINT "FK_d6a9bff34ad2e4258ff514b92f5"`);
        await queryRunner.query(`ALTER TABLE "commande" DROP CONSTRAINT "FK_fca7bf8280d73df043bb8920f8a"`);
        await queryRunner.query(`ALTER TABLE "commande" DROP CONSTRAINT "FK_56e8aba960194cd80a446ddf477"`);
        await queryRunner.query(`ALTER TABLE "commande" DROP CONSTRAINT "FK_dc53f6c4f69ad7cf866c5ca030d"`);
        await queryRunner.query(`ALTER TABLE "commande" DROP CONSTRAINT "FK_05743bd4380661370076bb86fba"`);
        await queryRunner.query(`ALTER TABLE "adresse" DROP CONSTRAINT "FK_94d021a1a195fa1bfba575e909e"`);
        await queryRunner.query(`ALTER TABLE "commerce" DROP CONSTRAINT "FK_a9578a863254b738e36643e9a8c"`);
        await queryRunner.query(`DROP TABLE "ligne_commande"`);
        await queryRunner.query(`DROP TABLE "produit"`);
        await queryRunner.query(`DROP TABLE "commande"`);
        await queryRunner.query(`DROP TYPE "commande_statut_enum"`);
        await queryRunner.query(`DROP TABLE "adresse"`);
        await queryRunner.query(`DROP TABLE "commerce"`);
        await queryRunner.query(`DROP TABLE "utilisateur"`);
        await queryRunner.query(`DROP TYPE "utilisateur_role_enum"`);
    }

}
