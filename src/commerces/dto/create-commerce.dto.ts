import {
  IsString,
  IsNotEmpty,
  IsIn,
  IsInt,
  IsPositive,
  IsOptional,
} from 'class-validator';
import { PositionGpsDto } from '../../commun/position-gps.dto.js';

// latitude / longitude : hérités de PositionGpsDto
export class CreateCommerceDto extends PositionGpsDto {
  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsString()
  @IsIn(['alimentation', 'boutique', 'repas'])
  categorie: string;

  @IsString()
  @IsNotEmpty()
  quartier: string;

  // Réservé à l'admin : attribuer la boutique à un compte commerce.
  // Un compte commerce qui crée une boutique en devient automatiquement le propriétaire.
  @IsOptional()
  @IsInt()
  @IsPositive()
  proprietaireId?: number;
}
