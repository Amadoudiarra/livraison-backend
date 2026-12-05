import { ForbiddenException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Socket } from 'socket.io';
import { SessionService } from '../auth/session.service.js';
import { CommandesService } from '../commandes/commandes.service.js';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import { SuiviGateway } from './suivi.gateway.js';

const socketDe = (sub: number, role: Role) =>
  ({ data: { utilisateur: { sub, role } }, join: vi.fn() }) as unknown as Socket;

describe('SuiviGateway : positions du livreur', () => {
  let gateway: SuiviGateway;
  const emit = vi.fn();
  const commandes = {
    commandeConcernee: vi.fn(),
    verifierLivreurEnCourse: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        SuiviGateway,
        { provide: SessionService, useValue: {} },
        { provide: CommandesService, useValue: commandes },
      ],
    }).compile();
    gateway = module.get(SuiviGateway);
    // Le serveur socket.io simulé : to(salle).emit(...)
    Object.assign(gateway, { serveur: { to: vi.fn(() => ({ emit })) } });
  });

  it('diffuse la position du livreur à la salle de la commande', async () => {
    const r = await gateway.position(socketDe(3, Role.LIVREUR), {
      commandeId: 2,
      latitude: 12.64,
      longitude: -8,
    });
    expect(r.ok).toBe(true);
    expect(emit).toHaveBeenCalledWith(
      'position',
      expect.objectContaining({ commandeId: 2, latitude: 12.64, longitude: -8 }),
    );
  });

  it('ne diffuse rien si ce n’est pas le livreur de la commande', async () => {
    commandes.verifierLivreurEnCourse.mockRejectedValueOnce(
      new ForbiddenException("Vous n'êtes pas le livreur de cette commande"),
    );
    const r = await gateway.position(socketDe(52, Role.LIVREUR), {
      commandeId: 2,
      latitude: 1,
      longitude: 1,
    });
    expect(r).toEqual({ ok: false, erreur: "Vous n'êtes pas le livreur de cette commande" });
    expect(emit).not.toHaveBeenCalled();
  });

  it('refuse une position invalide sans interroger la base', async () => {
    const r = await gateway.position(socketDe(3, Role.LIVREUR), {
      commandeId: 2,
      latitude: 200,
      longitude: -8,
    });
    expect(r.ok).toBe(false);
    expect(commandes.verifierLivreurEnCourse).not.toHaveBeenCalled();
  });

  it('ne laisse pas suivre une commande qui ne vous concerne pas', async () => {
    commandes.commandeConcernee.mockRejectedValueOnce(
      new ForbiddenException('Cette commande ne vous concerne pas'),
    );
    const socket = socketDe(51, Role.CLIENT);
    const r = await gateway.suivre(socket, { commandeId: 2 });
    expect(r.ok).toBe(false);
    expect(socket.join).not.toHaveBeenCalled();
  });

  it('donne la dernière position connue à qui rejoint en cours de route', async () => {
    await gateway.position(socketDe(3, Role.LIVREUR), {
      commandeId: 2,
      latitude: 12.64,
      longitude: -8,
    });
    const r = await gateway.suivre(socketDe(2, Role.CLIENT), { commandeId: 2 });
    expect(r).toMatchObject({ ok: true, position: { latitude: 12.64, longitude: -8 } });
  });
});
