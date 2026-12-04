import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Commerce } from '../../commerces/entities/commerce.entity.js';

@Entity()
export class Produit {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column()
  prix: number; // en FCFA

  @Column({ default: true })
  disponible: boolean;

  @ManyToOne(() => Commerce)
  commerce: Commerce;
}
