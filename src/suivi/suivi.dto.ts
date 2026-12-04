import { IsInt, IsLatitude, IsLongitude, IsPositive } from 'class-validator';

export class SuivreDto {
  @IsInt()
  @IsPositive()
  commandeId: number;
}

export class PositionLivreurDto extends SuivreDto {
  @IsLatitude()
  latitude: number;

  @IsLongitude()
  longitude: number;
}

// Ce que reçoivent ceux qui suivent la commande
export interface PositionDiffusee {
  commandeId: number;
  latitude: number;
  longitude: number;
  le: string; // date ISO de la mesure
}
