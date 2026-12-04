import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { PositionGpsDto } from '../../commun/position-gps.dto.js';

// Pas de champ client : l'adresse appartient toujours au compte connecté.
// latitude / longitude : hérités de PositionGpsDto
export class CreateAdressDto extends PositionGpsDto {
  @IsString()
  @IsNotEmpty()
  quartier: string;

  @IsOptional()
  @IsString()
  repere?: string;
}
