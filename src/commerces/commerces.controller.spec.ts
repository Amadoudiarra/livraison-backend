import { Test, TestingModule } from '@nestjs/testing';
import { SessionService } from '../auth/session.service.js';
import { CommercesController } from './commerces.controller.js';
import { CommercesService } from './commerces.service.js';

describe('CommercesController', () => {
  let controller: CommercesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommercesController],
      providers: [
        { provide: CommercesService, useValue: {} },
        { provide: SessionService, useValue: {} },
      ],
    }).compile();

    controller = module.get<CommercesController>(CommercesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
