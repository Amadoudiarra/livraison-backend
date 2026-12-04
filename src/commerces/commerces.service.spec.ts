import { ForbiddenException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CommercesService } from './commerces.service.js';
import { Commerce } from './entities/commerce.entity.js';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import type { UtilisateurConnecte } from '../auth/utilisateur-connecte.js';

const commercant: UtilisateurConnecte = { sub: 10, role: Role.COMMERCE };
const admin: UtilisateurConnecte = { sub: 1, role: Role.ADMIN };
const dto = { nom: 'Pharmacie Kanté', categorie: 'boutique', quartier: 'ACI 2000' };

describe('CommercesService : chaque boutique a un propriétaire', () => {
  let service: CommercesService;
  const repo = {
    create: vi.fn((data) => data),
    save: vi.fn(async (data) => data),
    findOneBy: vi.fn(),
    delete: vi.fn(async () => ({ affected: 1 })),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    // Boutique 2 appartient au concurrent (compte 20)
    repo.findOneBy.mockImplementation(async ({ id }: { id: number }) =>
      id === 1 ? { id: 1, proprietaireId: 10 } : { id: 2, proprietaireId: 20 },
    );
    const module = await Test.createTestingModule({
      providers: [
        CommercesService,
        { provide: getRepositoryToken(Commerce), useValue: repo },
      ],
    }).compile();
    service = module.get(CommercesService);
  });

  it('rend le compte commerce propriétaire de la boutique qu’il crée', async () => {
    const res = await service.create(dto, commercant);
    expect(res.proprietaireId).toBe(10);
  });

  it('refuse qu’un compte commerce crée une boutique au nom d’un autre', async () => {
    await expect(
      service.create({ ...dto, proprietaireId: 20 }, commercant),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('laisse l’admin attribuer une boutique à un compte commerce', async () => {
    const res = await service.create({ ...dto, proprietaireId: 20 }, admin);
    expect(res.proprietaireId).toBe(20);
  });

  it('refuse de modifier ou supprimer la boutique d’un concurrent', async () => {
    await expect(
      service.update(2, { nom: 'Piratée' }, commercant),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.remove(2, commercant)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(repo.save).not.toHaveBeenCalled();
    expect(repo.delete).not.toHaveBeenCalled();
  });

  it('refuse qu’un compte commerce donne sa boutique à un autre compte', async () => {
    await expect(
      service.update(1, { proprietaireId: 20 }, commercant),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('modifie sa propre boutique', async () => {
    const res = await service.update(1, { quartier: 'Hamdallaye' }, commercant);
    expect(res.quartier).toBe('Hamdallaye');
  });
});
