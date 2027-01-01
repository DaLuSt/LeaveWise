/**
 * France regions with additional holidays.
 *
 * Besides the 11 national public holidays, France only has additional
 * holidays in Alsace-Moselle (Elzas en Moezel): Saint-Étienne (26 December)
 * and Good Friday. Municipal/local holidays are not supported.
 * Without a selected region, only the national holidays apply.
 */

export const frRegions = Object.freeze([
  { code: 'ALS', nameKey: 'regions.ALS' }, // Elzas-Lotharingen (Alsace-Moselle)
]);
