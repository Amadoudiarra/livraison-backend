import { Test, TestingModule } from '@nestjs/testing';
import { SessionService } from '../auth/session.service.js';
import { AdressesController } from './adresses.controller.js';
import { AdressesService } from './adresses.service.js';

describe('AdressesController', () => {
  let controller: AdressesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdressesController],
      providers: [
        { provide: AdressesService, useValue: {} },
        { provide: SessionService, useValue: {} },
      ],
    }).compile();

    controller = module.get<AdressesController>(AdressesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
