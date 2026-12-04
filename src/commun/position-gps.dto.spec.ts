import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PositionGpsDto } from './position-gps.dto.js';

const erreurs = async (corps: object) =>
  (await validate(plainToInstance(PositionGpsDto, corps))).map((e) => e.property);

describe('PositionGpsDto : latitude et longitude vont ensemble', () => {
  it('accepte une position complète (Bamako)', async () => {
    expect(await erreurs({ latitude: 12.6392, longitude: -8.0029 })).toEqual([]);
  });

  it('accepte aucune position', async () => {
    expect(await erreurs({})).toEqual([]);
  });

  it('accepte les deux à null pour effacer la position', async () => {
    expect(await erreurs({ latitude: null, longitude: null })).toEqual([]);
  });

  it('refuse une latitude sans longitude, et l’inverse', async () => {
    expect(await erreurs({ latitude: 12.6 })).toEqual(['longitude']);
    expect(await erreurs({ longitude: -8 })).toEqual(['latitude']);
  });

  it('refuse des valeurs hors limites', async () => {
    expect(await erreurs({ latitude: 95, longitude: -8 })).toEqual(['latitude']);
    expect(await erreurs({ latitude: 12.6, longitude: 200 })).toEqual(['longitude']);
  });
});

// PartialType contournait la règle : on vérifie les DTO de modification eux-mêmes
describe('DTO de modification : la règle de position tient toujours', () => {
  it.each([
    ['UpdateCommerceDto', () => import('../commerces/dto/update-commerce.dto.js').then((m) => m.UpdateCommerceDto)],
    ['UpdateAdressDto', () => import('../adresses/dto/update-adress.dto.js').then((m) => m.UpdateAdressDto)],
  ])('%s refuse une latitude seule, accepte la paire ou rien', async (_nom, charger) => {
    const Dto = await charger();
    const props = async (corps: object) =>
      (await validate(plainToInstance(Dto, corps))).map((e) => e.property);
    expect(await props({ latitude: 12.6 })).toEqual(['longitude']);
    expect(await props({ latitude: 12.6, longitude: -8 })).toEqual([]);
    expect(await props({ quartier: 'Hamdallaye' })).toEqual([]);
  });
});
