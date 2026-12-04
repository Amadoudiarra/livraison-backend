import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { LignesCommandeService } from './lignes-commande.service.js';
import { CreateLignesCommandeDto } from './dto/create-lignes-commande.dto.js';
import { UpdateLignesCommandeDto } from './dto/update-lignes-commande.dto.js';

@Controller('lignes-commande')
export class LignesCommandeController {
  constructor(private readonly lignesCommandeService: LignesCommandeService) {}

  @Post()
  create(@Body() createLignesCommandeDto: CreateLignesCommandeDto) {
    return this.lignesCommandeService.create(createLignesCommandeDto);
  }

  @Get()
  findAll() {
    return this.lignesCommandeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.lignesCommandeService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateLignesCommandeDto: UpdateLignesCommandeDto,
  ) {
    return this.lignesCommandeService.update(+id, updateLignesCommandeDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.lignesCommandeService.remove(+id);
  }
}
