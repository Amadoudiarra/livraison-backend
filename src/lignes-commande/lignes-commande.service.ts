import { Injectable } from '@nestjs/common';
import { CreateLignesCommandeDto } from './dto/create-lignes-commande.dto.js';
import { UpdateLignesCommandeDto } from './dto/update-lignes-commande.dto.js';

@Injectable()
export class LignesCommandeService {
  create(createLignesCommandeDto: CreateLignesCommandeDto) {
    return 'This action adds a new lignesCommande';
  }

  findAll() {
    return `This action returns all lignesCommande`;
  }

  findOne(id: number) {
    return `This action returns a #${id} lignesCommande`;
  }

  update(id: number, updateLignesCommandeDto: UpdateLignesCommandeDto) {
    return `This action updates a #${id} lignesCommande`;
  }

  remove(id: number) {
    return `This action removes a #${id} lignesCommande`;
  }
}
