import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { CommandesController } from './commandes.controller.js';
import { CommandesService } from './commandes.service.js';

describe('CommandesController', () => {
  let controller: CommandesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommandesController],
      providers: [
        { provide: CommandesService, useValue: {} },
        { provide: JwtService, useValue: {} },
      ],
    }).compile();

    controller = module.get<CommandesController>(CommandesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
