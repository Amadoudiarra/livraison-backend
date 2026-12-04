import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AdressesService } from './adresses.service.js';
import { Adresse } from './entities/adresse.entity.js';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import type { UtilisateurConnecte } from '../auth/utilisateur-connecte.js';

const moi: UtilisateurConnecte = { sub: 10, role: Role.CLIENT };
const admin: UtilisateurConnecte = { sub: 1, role: Role.ADMIN };

describe('AdressesService : chacun ses adresses', () => {
  let service: AdressesService;
  const repo = {
    create: vi.fn((data) => data),
    save: vi.fn(async (data) => data),
    find: vi.fn(async () => []),
    // Adresse 1 est à moi, adresse 2 à un autre client
    findOneBy: vi.fn(async ({ id }: { id: number }) =>
      ({ 1: { id: 1, clientId: 10 }, 2: { id: 2, clientId: 20 } })[id] ?? null,
    ),
    delete: vi.fn(async () => ({ affected: 1 })),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        AdressesService,
        { provide: getRepositoryToken(Adresse), useValue: repo },
      ],
    }).compile();
    service = module.get(AdressesService);
  });

  it('attribue l’adresse créée au compte connecté', async () => {
    const res = await service.create({ quartier: 'Badalabougou' }, moi);
    expect(res.clientId).toBe(10);
  });

  it('ne liste que mes adresses', async () => {
    await service.findAll(moi);
    expect(repo.find).toHaveBeenCalledWith({ where: { clientId: 10 } });
  });

  it('liste toutes les adresses pour l’admin', async () => {
    await service.findAll(admin);
    expect(repo.find).toHaveBeenCalledWith();
  });

  it('refuse de lire, modifier ou supprimer l’adresse d’un autre', async () => {
    await expect(service.findOne(2, moi)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    await expect(
      service.update(2, { quartier: 'X' }, moi),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.remove(2, moi)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(repo.save).not.toHaveBeenCalled();
    expect(repo.delete).not.toHaveBeenCalled();
  });

  it('modifie et supprime ma propre adresse', async () => {
    const res = await service.update(1, { repere: 'près du marché' }, moi);
    expect(res.repere).toBe('près du marché');
    await service.remove(1, moi);
    expect(repo.delete).toHaveBeenCalledWith(1);
  });

  it('renvoie 404 pour une adresse inexistante', async () => {
    await expect(service.findOne(99, moi)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
