import { IsString, IsNotEmpty, IsInt, IsPositive, IsBoolean } from 'class-validator';

export class CreateProduitDto {
  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsInt()
  @IsPositive()
  prix: number;

  @IsBoolean()
  disponible: boolean;

  @IsInt()
  @IsPositive()
  commerceId: number;
}