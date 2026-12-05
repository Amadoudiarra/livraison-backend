import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Role, Utilisateur } from '../utilisateurs/entities/utilisateur.entity.js';
import { SessionService } from './session.service.js';

describe('SessionService : jeton vérifié, rôle relu en base', () => {
  let service: SessionService;
  const jwt = { verifyAsync: vi.fn() };
  const repo = { findOne: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        SessionService,
        { provide: JwtService, useValue: jwt },
        { provide: getRepositoryToken(Utilisateur), useValue: repo },
      ],
    }).compile();
    service = module.get(SessionService);
  });

  it('prend le rôle en base, pas celui du jeton', async () => {
    // Le jeton dit "admin", mais le compte a été rétrogradé en client
    jwt.verifyAsync.mockResolvedValue({ sub: 7, role: Role.ADMIN });
    repo.findOne.mockResolvedValue({ id: 7, role: Role.CLIENT });

    await expect(service.verifier('jeton')).resolves.toEqual({ sub: 7, role: Role.CLIENT });
  });

  it('refuse le jeton d’un compte supprimé', async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: 7, role: Role.CLIENT });
    repo.findOne.mockResolvedValue(null);

    await expect(service.verifier('jeton')).rejects.toThrow(UnauthorizedException);
  });

  it('refuse un jeton invalide sans interroger la base', async () => {
    jwt.verifyAsync.mockRejectedValue(new Error('invalid signature'));

    await expect(service.verifier('faux')).rejects.toThrow('Jeton invalide ou expiré');
    expect(repo.findOne).not.toHaveBeenCalled();
  });
});
