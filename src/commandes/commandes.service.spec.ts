import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CommandesService } from './commandes.service.js';
import { Commande, StatutCommande } from './entities/commande.entity.js';
import { Adresse } from '../adresses/entities/adresse.entity.js';
import { Commerce } from '../commerces/entities/commerce.entity.js';
import { Produit } from '../produits/entities/produit.entity.js';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import type { UtilisateurConnecte } from '../auth/utilisateur-connecte.js';

// Le client 10 commande à la boutique 1 (compte commerce 30), livrée par le livreur 40
const client: UtilisateurConnecte = { sub: 10, role: Role.CLIENT };
const autreClient: UtilisateurConnecte = { sub: 11, role: Role.CLIENT };
const boutique: UtilisateurConnecte = { sub: 30, role: Role.COMMERCE };
const concurrent: UtilisateurConnecte = { sub: 31, role: Role.COMMERCE };
const livreur: UtilisateurConnecte = { sub: 40, role: Role.LIVREUR };
const admin: UtilisateurConnecte = { sub: 1, role: Role.ADMIN };

const commandeEnBase = (statut: StatutCommande) => ({
  id: 5,
  clientId: 10,
  livreurId: 40,
  commerceId: 1,
  commerce: { id: 1, proprietaireId: 30 },
  statut,
});

describe('CommandesService : une commande ne regarde que ceux qu’elle concerne', () => {
  let service: CommandesService;
  const commandeRepo = {
    create: vi.fn((data) => data),
    save: vi.fn(async (data) => data),
    find: vi.fn(async () => []),
    findOne: vi.fn(),
    findOneOrFail: vi.fn(async () => ({})),
    findOneBy: vi.fn(),
    findOneByOrFail: vi.fn(async () => ({})),
    update: vi.fn(),
    delete: vi.fn(async () => ({ affected: 1 })),
  };
  const adresseRepo = {
    findOneBy: vi.fn(async ({ id }: { id: number }) =>
      ({ 1: { id: 1, clientId: 10 }, 2: { id: 2, clientId: 11 } })[id] ?? null,
    ),
  };
  const commerceRepo = {
    findOneBy: vi.fn(async ({ id }: { id: number }) =>
      id === 1 ? { id: 1, proprietaireId: 30 } : null,
    ),
  };
  // Seuls les produits 100 (500 F) et 101 (indisponible) sont dans la boutique 1
  const produitRepo = {
    findBy: vi.fn(async () => [
      { id: 100, prix: 500, disponible: true },
      { id: 101, prix: 900, disponible: false },
    ]),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    commandeRepo.findOne.mockResolvedValue(
      commandeEnBase(StatutCommande.EN_ATTENTE),
    );
    const module = await Test.createTestingModule({
      providers: [
        CommandesService,
        { provide: getRepositoryToken(Commande), useValue: commandeRepo },
        { provide: getRepositoryToken(Adresse), useValue: adresseRepo },
        { provide: getRepositoryToken(Commerce), useValue: commerceRepo },
        { provide: getRepositoryToken(Produit), useValue: produitRepo },
      ],
    }).compile();
    service = module.get(CommandesService);
  });

  describe('création', () => {
    const base = { commerceId: 1, adresseId: 1 };

    it('calcule le total avec les prix en base, au nom du client connecté', async () => {
      const res = await service.create(
        { ...base, lignes: [{ produitId: 100, quantite: 3 }] },
        client,
      );
      expect(res.total).toBe(1500);
      expect(res.clientId).toBe(10);
      expect(res.lignes[0].prixUnitaire).toBe(500);
    });

    it('refuse de livrer à l’adresse d’un autre client', async () => {
      await expect(
        service.create(
          { ...base, adresseId: 2, lignes: [{ produitId: 100, quantite: 1 }] },
          client,
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(commandeRepo.save).not.toHaveBeenCalled();
    });

    it('refuse un produit qui n’est pas dans cette boutique', async () => {
      await expect(
        service.create(
          { ...base, lignes: [{ produitId: 999, quantite: 1 }] },
          client,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('refuse un produit indisponible', async () => {
      await expect(
        service.create(
          { ...base, lignes: [{ produitId: 101, quantite: 1 }] },
          client,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('renvoie 404 pour une boutique inexistante', async () => {
      await expect(
        service.create(
          { ...base, commerceId: 9, lignes: [{ produitId: 100, quantite: 1 }] },
          client,
        ),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('lecture', () => {
    it('filtre la liste selon le rôle', async () => {
      await service.findAll(client);
      await service.findAll(boutique);
      await service.findAll(livreur);
      await service.findAll(admin);
      const filtres = commandeRepo.find.mock.calls.map(
        (c: unknown[]) => (c[0] as { where: unknown }).where,
      );
      expect(filtres).toEqual([
        { clientId: 10 },
        { commerce: { proprietaireId: 30 } },
        { livreurId: 40 },
        undefined,
      ]);
    });

    it('refuse une commande qui ne vous concerne pas', async () => {
      for (const u of [autreClient, concurrent]) {
        await expect(service.findOne(5, u)).rejects.toBeInstanceOf(
          ForbiddenException,
        );
      }
    });
  });

  describe('prise en charge par un livreur', () => {
    it('attribue la commande si elle est acceptée et libre', async () => {
      commandeRepo.update.mockResolvedValue({ affected: 1 });
      await service.prendreEnCharge(5, livreur);
      // La condition « libre et acceptée » est dans le WHERE : c'est la base qui tranche
      expect(commandeRepo.update).toHaveBeenCalledWith(
        expect.objectContaining({ id: 5, statut: StatutCommande.ACCEPTEE }),
        { livreurId: 40 },
      );
    });

    it('répond 409 si un autre livreur l’a prise juste avant', async () => {
      commandeRepo.update.mockResolvedValue({ affected: 0 });
      commandeRepo.findOneBy.mockResolvedValue({
        id: 5,
        statut: StatutCommande.ACCEPTEE,
        livreurId: 41,
      });
      await expect(service.prendreEnCharge(5, livreur)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('répond 409 si la boutique n’a pas encore accepté', async () => {
      commandeRepo.update.mockResolvedValue({ affected: 0 });
      commandeRepo.findOneBy.mockResolvedValue({
        id: 5,
        statut: StatutCommande.EN_ATTENTE,
        livreurId: null,
      });
      await expect(service.prendreEnCharge(5, livreur)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('répond 404 si la commande n’existe pas', async () => {
      commandeRepo.update.mockResolvedValue({ affected: 0 });
      commandeRepo.findOneBy.mockResolvedValue(null);
      await expect(service.prendreEnCharge(99, livreur)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('changement de statut', () => {
    const passer = (
      u: UtilisateurConnecte,
      de: StatutCommande,
      vers: StatutCommande,
    ) => {
      commandeRepo.findOne.mockResolvedValue(commandeEnBase(de));
      return service.update(5, { statut: vers }, u);
    };
    const S = StatutCommande;

    it('autorise chacun à faire son étape', async () => {
      await passer(boutique, S.EN_ATTENTE, S.ACCEPTEE);
      await passer(livreur, S.ACCEPTEE, S.EN_LIVRAISON);
      await passer(livreur, S.EN_LIVRAISON, S.LIVREE);
      await passer(client, S.EN_ATTENTE, S.ANNULEE);
      await passer(admin, S.LIVREE, S.ANNULEE);
      expect(commandeRepo.save).toHaveBeenCalledTimes(5);
    });

    it('refuse les étapes qui ne sont pas les siennes', async () => {
      const refus: [UtilisateurConnecte, StatutCommande, StatutCommande][] = [
        [client, S.EN_ATTENTE, S.LIVREE], // le client ne se livre pas lui-même
        [client, S.ACCEPTEE, S.ANNULEE], // trop tard pour annuler
        [boutique, S.EN_ATTENTE, S.LIVREE],
        [livreur, S.EN_ATTENTE, S.EN_LIVRAISON], // pas encore acceptée
        [concurrent, S.EN_ATTENTE, S.ANNULEE], // pas sa boutique
      ];
      for (const [u, de, vers] of refus) {
        await expect(passer(u, de, vers)).rejects.toBeInstanceOf(
          ForbiddenException,
        );
      }
      expect(commandeRepo.save).not.toHaveBeenCalled();
    });
  });
});
