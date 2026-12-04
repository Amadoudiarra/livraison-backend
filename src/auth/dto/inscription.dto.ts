import { IsString, IsNotEmpty, IsPhoneNumber, MinLength } from 'class-validator';

export class InscriptionDto {
  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsPhoneNumber('ML')
  telephone: string;

  @IsString()
  @MinLength(8)
  motDePasse: string;
}