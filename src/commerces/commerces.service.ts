import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCommerceDto } from './dto/create-commerce.dto.js';
import { UpdateCommerceDto } from './dto/update-commerce.dto.js';
import { Commerce } from './entities/commerce.entity.js';
import { verifierProprietaire } from './verifier-proprietaire.js';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import type { UtilisateurConnecte } from '../auth/utilisateur-connecte.js';

@Injectable()
export class CommercesService {
  constructor(
    @InjectRepository(Commerce)
    private readonly commerceRepo: Repository<Commerce>,
  ) {}

  findAll() {
    return this.commerceRepo.find();
  }

  async create(dto: CreateCommerceDto, utilisateur: UtilisateurConnecte) {
    this.refuserChangementProprietaire(dto, utilisateur);
    // Un compte commerce devient propriétaire de la boutique qu'il crée
    const proprietaireId =
      utilisateur.role === Role.ADMIN
        ? (dto.proprietaireId ?? null)
        : utilisateur.sub;
    return this.commerceRepo.save(
      this.commerceRepo.create({ ...dto, proprietaireId }),
    );
  }

  findOne(id: number) {
    return this.commerceRepo.findOneBy({ id });
  }

  async update(
    id: number,
    dto: UpdateCommerceDto,
    utilisateur: UtilisateurConnecte,
  ) {
    const commerce = await this.commerceAutorise(id, utilisateur);
    this.refuserChangementProprietaire(dto, utilisateur);
    Object.assign(commerce, dto);
    return this.commerceRepo.save(commerce);
  }

  async remove(id: number, utilisateur: UtilisateurConnecte): Promise<void> {
    await this.commerceAutorise(id, utilisateur);
    await this.commerceRepo.delete(id);
  }

  private async commerceAutorise(id: number, utilisateur: UtilisateurConnecte) {
    const commerce = await this.findOne(id);
    if (!commerce) throw new NotFoundException(`Commerce ${id} introuvable`);
    verifierProprietaire(commerce, utilisateur);
    return commerce;
  }

  // Seul l'admin choisit le propriétaire : un compte commerce ne peut pas
  // donner sa boutique à un autre compte
  private refuserChangementProprietaire(
    dto: UpdateCommerceDto,
    utilisateur: UtilisateurConnecte,
  ) {
    if (
      utilisateur.role !== Role.ADMIN &&
      dto.proprietaireId !== undefined &&
      dto.proprietaireId !== utilisateur.sub
    ) {
      throw new ForbiddenException('Seul un admin peut changer le propriétaire');
    }
  }
}
