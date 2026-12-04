import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Utilisateur } from '../../utilisateurs/entities/utilisateur.entity.js';

@Entity()
export class Commerce {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column()
  categorie: string;

  @Column()
  quartier: string;

  // Position GPS (degrés décimaux) ; vide tant que la boutique ne l'a pas renseignée
  @Column('double precision', { nullable: true })
  latitude: number | null;

  @Column('double precision', { nullable: true })
  longitude: number | null;

  // Le compte commerce qui gère cette boutique.
  // nullable : les boutiques créées avant cette colonne n'ont pas encore de propriétaire
  // (seul un admin peut alors les modifier).
  @ManyToOne(() => Utilisateur, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'proprietaireId' })
  proprietaire: Utilisateur | null;

  @Column({ type: 'int', nullable: true })
  proprietaireId: number | null;
}
