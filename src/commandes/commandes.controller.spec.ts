import { Test, TestingModule } from '@nestjs/testing';
import { SessionService } from '../auth/session.service.js';
import { CommandesController } from './commandes.controller.js';
import { CommandesService } from './commandes.service.js';

describe('CommandesController', () => {
  let controller: CommandesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommandesController],
      providers: [
        { provide: CommandesService, useValue: {} },
        { provide: SessionService, useValue: {} },
      ],
    }).compile();

    controller = module.get<CommandesController>(CommandesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
