import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProduitDto } from './dto/create-produit.dto.js';
import { UpdateProduitDto } from './dto/update-produit.dto.js';
import { Produit } from './entities/produit.entity.js';
import { Commerce } from '../commerces/entities/commerce.entity.js';
import { verifierProprietaire } from '../commerces/verifier-proprietaire.js';
import type { UtilisateurConnecte } from '../auth/utilisateur-connecte.js';

@Injectable()
export class ProduitsService {
  constructor(
    @InjectRepository(Produit)
    private readonly produitRepository: Repository<Produit>,
    @InjectRepository(Commerce)
    private readonly commerceRepository: Repository<Commerce>,
  ) {}

  findByCommerce(commerceId: number) {
    return this.produitRepository.find({
      where: { commerce: { id: commerceId } },
    });
  }

  async findOne(id: number) {
    const produit = await this.produitRepository.findOneBy({ id });
    if (!produit) throw new NotFoundException(`Produit ${id} introuvable`);
    return produit;
  }

  async create(dto: CreateProduitDto, utilisateur: UtilisateurConnecte) {
    const { commerceId, ...donnees } = dto;
    // On ne peut ajouter un produit que dans sa propre boutique
    await this.commerceAutorise(commerceId, utilisateur);
    const produit = this.produitRepository.create({
      ...donnees,
      commerce: { id: commerceId },
    });
    return this.produitRepository.save(produit);
  }

  async update(
    id: number,
    dto: UpdateProduitDto,
    utilisateur: UtilisateurConnecte,
  ) {
    const produit = await this.produitAutorise(id, utilisateur);
    const { commerceId, ...donnees } = dto;
    Object.assign(produit, donnees);
    if (commerceId !== undefined && commerceId !== produit.commerce.id) {
      // Déplacer le produit : la boutique d'arrivée doit aussi être la sienne
      produit.commerce = await this.commerceAutorise(commerceId, utilisateur);
    }
    return this.produitRepository.save(produit);
  }

  async remove(id: number, utilisateur: UtilisateurConnecte): Promise<void> {
    const produit = await this.produitAutorise(id, utilisateur);
    await this.produitRepository.delete(produit.id);
  }

  // Charge le produit avec sa boutique, et vérifie que la boutique est au compte connecté
  private async produitAutorise(id: number, utilisateur: UtilisateurConnecte) {
    const produit = await this.produitRepository.findOne({
      where: { id },
      relations: { commerce: true },
    });
    if (!produit) throw new NotFoundException(`Produit ${id} introuvable`);
    verifierProprietaire(produit.commerce, utilisateur);
    return produit;
  }

  private async commerceAutorise(
    commerceId: number,
    utilisateur: UtilisateurConnecte,
  ) {
    const commerce = await this.commerceRepository.findOneBy({
      id: commerceId,
    });
    if (!commerce) {
      throw new NotFoundException(`Commerce ${commerceId} introuvable`);
    }
    verifierProprietaire(commerce, utilisateur);
    return commerce;
  }
}
