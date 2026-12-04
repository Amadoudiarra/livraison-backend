import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export enum Role {
  CLIENT = 'client',
  LIVREUR = 'livreur',
  COMMERCE = 'commerce',
  ADMIN = 'admin',
}

@Entity()
export class Utilisateur {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column({ unique: true })
  telephone: string; // ex. "+22370000000"

  @Column({ select: false })
  motDePasse: string;

  @Column({ type: 'enum', enum: Role, default: Role.CLIENT })
  role: Role;

  @CreateDateColumn()
  creeLe: Date;
}
