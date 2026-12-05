import { Test, TestingModule } from '@nestjs/testing';
import { SessionService } from '../auth/session.service.js';
import { UtilisateursController } from './utilisateurs.controller.js';
import { UtilisateursService } from './utilisateurs.service.js';

describe('UtilisateursController', () => {
  let controller: UtilisateursController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UtilisateursController],
      providers: [
        UtilisateursService,
        { provide: SessionService, useValue: {} },
      ],
    }).compile();

    controller = module.get<UtilisateursController>(UtilisateursController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
