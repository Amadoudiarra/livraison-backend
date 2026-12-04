import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  ValidateNested,
} from 'class-validator';

export class LigneCommandeDto {
  @IsInt()
  @IsPositive()
  produitId: number;

  @IsInt()
  @IsPositive()
  quantite: number;
}

// Pas de client, de prix ni de total : le client est le compte connecté,
// les prix sont lus en base et le total est calculé par le serveur.
export class CreateCommandeDto {
  @IsInt()
  @IsPositive()
  commerceId: number;

  @IsInt()
  @IsPositive()
  adresseId: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => LigneCommandeDto)
  lignes: LigneCommandeDto[];

  @IsOptional()
  @IsIn(['cash', 'orange_money', 'moov_money'])
  paiement?: string;
}
