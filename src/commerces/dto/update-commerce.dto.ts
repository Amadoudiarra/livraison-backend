import { IntersectionType, OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateCommerceDto } from './create-commerce.dto.js';
import { PositionGpsDto } from '../../commun/position-gps.dto.js';

// Tous les champs deviennent facultatifs, SAUF la règle de position :
// PartialType rendrait latitude et longitude facultatives chacune de leur côté,
// on les retire donc et on remet PositionGpsDto tel quel (les deux ou aucune).
export class UpdateCommerceDto extends IntersectionType(
  PartialType(OmitType(CreateCommerceDto, ['latitude', 'longitude'] as const)),
  PositionGpsDto,
) {}
