import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { Commande } from '../../commandes/entities/commande.entity.js';
import { Produit } from '../../produits/entities/produit.entity.js';

@Entity()
export class LigneCommande {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Commande, (commande) => commande.lignes, {
    onDelete: 'CASCADE',
  })
  commande: Relation<Commande>;

  @ManyToOne(() => Produit)
  produit: Relation<Produit>;

  @Column()
  quantite: number;

  @Column()
  prixUnitaire: number; // prix au moment de la commande
}
