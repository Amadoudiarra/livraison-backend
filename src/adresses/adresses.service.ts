import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateAdressDto } from './dto/create-adress.dto.js';
import { UpdateAdressDto } from './dto/update-adress.dto.js';
import { Adresse } from './entities/adresse.entity.js';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import type { UtilisateurConnecte } from '../auth/utilisateur-connecte.js';

@Injectable()
export class AdressesService {
  constructor(
    @InjectRepository(Adresse)
    private readonly adresseRepo: Repository<Adresse>,
  ) {}

  create(dto: CreateAdressDto, utilisateur: UtilisateurConnecte) {
    return this.adresseRepo.save(
      this.adresseRepo.create({ ...dto, clientId: utilisateur.sub }),
    );
  }

  // L'admin voit tout ; les autres seulement leurs adresses
  findAll(utilisateur: UtilisateurConnecte) {
    if (utilisateur.role === Role.ADMIN) return this.adresseRepo.find();
    return this.adresseRepo.find({ where: { clientId: utilisateur.sub } });
  }

  findOne(id: number, utilisateur: UtilisateurConnecte) {
    return this.adresseAutorisee(id, utilisateur);
  }

  async update(
    id: number,
    dto: UpdateAdressDto,
    utilisateur: UtilisateurConnecte,
  ) {
    const adresse = await this.adresseAutorisee(id, utilisateur);
    Object.assign(adresse, dto);
    return this.adresseRepo.save(adresse);
  }

  async remove(id: number, utilisateur: UtilisateurConnecte): Promise<void> {
    await this.adresseAutorisee(id, utilisateur);
    await this.adresseRepo.delete(id);
  }

  private async adresseAutorisee(id: number, utilisateur: UtilisateurConnecte) {
    const adresse = await this.adresseRepo.findOneBy({ id });
    if (!adresse) throw new NotFoundException(`Adresse ${id} introuvable`);
    if (
      utilisateur.role !== Role.ADMIN &&
      adresse.clientId !== utilisateur.sub
    ) {
      throw new ForbiddenException('Cette adresse ne vous appartient pas');
    }
    return adresse;
  }
}
