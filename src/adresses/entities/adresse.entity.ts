import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Utilisateur } from '../../utilisateurs/entities/utilisateur.entity.js';

@Entity()
export class Adresse {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  quartier: string;

  @Column({ nullable: true })
  repere: string; // ex. "derrière la mosquée"

  @Column('double precision', { nullable: true })
  latitude: number | null;

  @Column('double precision', { nullable: true })
  longitude: number | null;

  // Le compte à qui appartient l'adresse
  @ManyToOne(() => Utilisateur, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'clientId' })
  client: Utilisateur;

  // nullable : des adresses ont pu être créées avant cette colonne
  @Column({ type: 'int', nullable: true })
  clientId: number | null;
}
