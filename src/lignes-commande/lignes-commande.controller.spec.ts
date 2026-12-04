import { Test, TestingModule } from '@nestjs/testing';
import { LignesCommandeController } from './lignes-commande.controller.js';
import { LignesCommandeService } from './lignes-commande.service.js';

describe('LignesCommandeController', () => {
  let controller: LignesCommandeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LignesCommandeController],
      providers: [LignesCommandeService],
    }).compile();

    controller = module.get<LignesCommandeController>(LignesCommandeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
