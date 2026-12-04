import { Test, TestingModule } from '@nestjs/testing';
import { LignesCommandeService } from './lignes-commande.service.js';

describe('LignesCommandeService', () => {
  let service: LignesCommandeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LignesCommandeService],
    }).compile();

    service = module.get<LignesCommandeService>(LignesCommandeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
