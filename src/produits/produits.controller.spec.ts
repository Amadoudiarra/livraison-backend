import { Test, TestingModule } from '@nestjs/testing';
import { SessionService } from '../auth/session.service.js';
import { ProduitsController } from './produits.controller.js';
import { ProduitsService } from './produits.service.js';

describe('ProduitsController', () => {
  let controller: ProduitsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProduitsController],
      providers: [
        { provide: ProduitsService, useValue: {} },
        { provide: SessionService, useValue: {} },
      ],
    }).compile();

    controller = module.get<ProduitsController>(ProduitsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
