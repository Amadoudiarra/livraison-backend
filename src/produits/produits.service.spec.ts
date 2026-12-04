import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProduitsService } from './produits.service.js';
import { Produit } from './entities/produit.entity.js';
import { Commerce } from '../commerces/entities/commerce.entity.js';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import type { UtilisateurConnecte } from '../auth/utilisateur-connecte.js';

// Boutique 1 appartient au compte 10, boutique 2 au compte 20 (concurrent)
const boutiques: Record<number, Partial<Commerce>> = {
  1: { id: 1, proprietaireId: 10 },
  2: { id: 2, proprietaireId: 20 },
};
const commercant: UtilisateurConnecte = { sub: 10, role: Role.COMMERCE };
const admin: UtilisateurConnecte = { sub: 1, role: Role.ADMIN };

describe('ProduitsService : un commerçant ne touche qu’à sa boutique', () => {
  let service: ProduitsService;
  const produitRepo = {
    findOne: vi.fn(),
    create: vi.fn((data) => data),
    save: vi.fn(async (data) => data),
    delete: vi.fn(async () => ({ affected: 1 })),
  };
  const commerceRepo = {
    findOneBy: vi.fn(async ({ id }: { id: number }) => boutiques[id] ?? null),
  };

  // Produit 5 est dans la boutique 1, produit 6 dans celle du concurrent
  const produitDe = (id: number, commerceId: number) => ({
    id,
    nom: 'Savon',
    prix: 500,
    commerce: { ...boutiques[commerceId] },
  });

  beforeEach(async () => {
    vi.clearAllMocks();
    produitRepo.findOne.mockImplementation(
      async ({ where: { id } }: { where: { id: number } }) =>
        ({ 5: produitDe(5, 1), 6: produitDe(6, 2) })[id] ?? null,
    );
    const module = await Test.createTestingModule({
      providers: [
        ProduitsService,
        { provide: getRepositoryToken(Produit), useValue: produitRepo },
        { provide: getRepositoryToken(Commerce), useValue: commerceRepo },
      ],
    }).compile();
    service = module.get(ProduitsService);
  });

  const nouveau = { nom: 'Riz', prix: 1000, disponible: true };

  it('crée un produit dans sa propre boutique', async () => {
    await service.create({ ...nouveau, commerceId: 1 }, commercant);
    expect(produitRepo.save).toHaveBeenCalled();
  });

  it('refuse de créer un produit chez un concurrent', async () => {
    await expect(
      service.create({ ...nouveau, commerceId: 2 }, commercant),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(produitRepo.save).not.toHaveBeenCalled();
  });

  it('renvoie 404 si la boutique n’existe pas', async () => {
    await expect(
      service.create({ ...nouveau, commerceId: 99 }, commercant),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('modifie un produit de sa boutique', async () => {
    const res = await service.update(5, { prix: 600 }, commercant);
    expect(res.prix).toBe(600);
  });

  it('refuse de modifier le produit d’un concurrent', async () => {
    await expect(
      service.update(6, { prix: 1 }, commercant),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(produitRepo.save).not.toHaveBeenCalled();
  });

  it('refuse de déplacer son produit vers la boutique d’un concurrent', async () => {
    await expect(
      service.update(5, { commerceId: 2 }, commercant),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(produitRepo.save).not.toHaveBeenCalled();
  });

  it('refuse de supprimer le produit d’un concurrent', async () => {
    await expect(service.remove(6, commercant)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(produitRepo.delete).not.toHaveBeenCalled();
  });

  it('supprime un produit de sa boutique', async () => {
    await service.remove(5, commercant);
    expect(produitRepo.delete).toHaveBeenCalledWith(5);
  });

  it('renvoie 404 pour un produit inexistant', async () => {
    await expect(service.remove(99, commercant)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('laisse l’admin agir sur toutes les boutiques', async () => {
    await service.update(6, { prix: 1 }, admin);
    await service.remove(6, admin);
    expect(produitRepo.delete).toHaveBeenCalledWith(6);
  });

  it('refuse un commerce sans propriétaire à un compte commerce', async () => {
    produitRepo.findOne.mockResolvedValueOnce({
      id: 7,
      commerce: { id: 3, proprietaireId: null },
    });
    await expect(service.remove(7, commercant)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });
});
