import { PartialType } from '@nestjs/mapped-types';
import { CreateLignesCommandeDto } from './create-lignes-commande.dto.js';

export class UpdateLignesCommandeDto extends PartialType(
  CreateLignesCommandeDto,
) {}
