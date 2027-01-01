import { ptMunicipalities } from './municipalities.js';

export function ptMunicipalityRegionCode(municipality) {
  return `PT-${municipality.code}`;
}

export const ptRegions = [
  ...ptMunicipalities.map((municipality) => ({
    code: ptMunicipalityRegionCode(municipality),
    nameKey: `regions.PT-${municipality.code}`,
  })),
  { code: 'PT-ACORES', nameKey: 'regions.PT-ACORES' },
  { code: 'PT-MADEIRA', nameKey: 'regions.PT-MADEIRA' },
  { code: 'PT-NAC', nameKey: 'regions.PT-NAC' },
];

export function getPortugueseMunicipality(regionCode) {
  return ptMunicipalities.find((municipality) => ptMunicipalityRegionCode(municipality) === regionCode);
}
