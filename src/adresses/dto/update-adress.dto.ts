import { IntersectionType, OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateAdressDto } from './create-adress.dto.js';
import { PositionGpsDto } from '../../commun/position-gps.dto.js';

// Même principe que UpdateCommerceDto : la position reste « les deux ou aucune »
export class UpdateAdressDto extends IntersectionType(
  PartialType(OmitType(CreateAdressDto, ['latitude', 'longitude'] as const)),
  PositionGpsDto,
) {}
