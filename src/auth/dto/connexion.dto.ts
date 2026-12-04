import { IsNotEmpty, IsPhoneNumber, IsString } from 'class-validator';

export class ConnexionDto {
  @IsPhoneNumber('ML')
  telephone: string;

  @IsString()
  @IsNotEmpty()
  motDePasse: string;
}