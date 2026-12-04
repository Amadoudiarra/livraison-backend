import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Utilisateur } from '../../utilisateurs/entities/utilisateur.entity.js';
import { Commerce } from '../../commerces/entities/commerce.entity.js';
import { Adresse } from '../../adresses/entities/adresse.entity.js';
import { LigneCommande } from '../../lignes-commande/entities/lignes-commande.entity.js';

export enum StatutCommande {
  EN_ATTENTE = 'en_attente',
  ACCEPTEE = 'acceptee',
  EN_LIVRAISON = 'en_livraison',
  LIVREE = 'livree',
  ANNULEE = 'annulee',
}

@Entity()
export class Commande {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Utilisateur)
  @JoinColumn({ name: 'clientId' })
  client: Utilisateur;

  @Column()
  clientId: number;

  @ManyToOne(() => Utilisateur, { nullable: true })
  @JoinColumn({ name: 'livreurId' })
  livreur: Utilisateur | null; // vide tant qu'aucun livreur n'a accepté

  @Column({ type: 'int', nullable: true })
  livreurId: number | null;

  @ManyToOne(() => Commerce)
  @JoinColumn({ name: 'commerceId' })
  commerce: Commerce;

  @Column()
  commerceId: number;

  @ManyToOne(() => Adresse)
  @JoinColumn({ name: 'adresseId' })
  adresse: Adresse;

  @Column()
  adresseId: number;

  @Column({
    type: 'enum',
    enum: StatutCommande,
    default: StatutCommande.EN_ATTENTE,
  })
  statut: StatutCommande;

  @Column()
  total: number; // en FCFA

  @Column({ default: 'cash' })
  paiement: string; // cash, orange_money, moov_money

  @OneToMany(() => LigneCommande, (ligne) => ligne.commande, { cascade: true })
  lignes: LigneCommande[];

  @CreateDateColumn()
  creeLe: Date;
}
