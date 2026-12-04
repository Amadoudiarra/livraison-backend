import { IsLatitude, IsLongitude, ValidateIf } from 'class-validator';

// Position GPS facultative, mais toujours complète : latitude ET longitude, ou aucune.
// Envoyer les deux à null efface la position.
// Bamako ≈ latitude 12.6, longitude -8.0 (degrés décimaux, comme Google Maps).
export class PositionGpsDto {
  @ValidateIf((o: PositionGpsDto) => o.latitude != null || o.longitude != null)
  @IsLatitude({ message: 'latitude doit être entre -90 et 90, et aller avec une longitude' })
  latitude?: number | null;

  @ValidateIf((o: PositionGpsDto) => o.latitude != null || o.longitude != null)
  @IsLongitude({ message: 'longitude doit être entre -180 et 180, et aller avec une latitude' })
  longitude?: number | null;
}
