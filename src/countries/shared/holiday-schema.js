/**
 * Shared holiday data model.
 *
 * Every country module must produce holiday objects that comply with this
 * schema. The optimization engine only consumes normalized holiday data and
 * never contains country-specific rules.
 *
 * @typedef {Object} Holiday
 * @property {string} id Stable identifier, unique within a country module.
 * @property {string} countryCode ISO 3166-1 alpha-2 country code.
 * @property {string} nameKey i18n translation key for the holiday name.
 *                            Custom (user-defined) holidays may use `name` instead.
 * @property {string} [name] Free-text name for custom holidays.
 * @property {string} date ISO date-only string (YYYY-MM-DD).
 * @property {number} year Calendar year of the holiday.
 * @property {'NATIONAL'|'REGIONAL'|'CUSTOM'|'EMPLOYER'} category
 * @property {boolean} official Whether the day is an officially recognized public holiday.
 * @property {string[]} regions Region codes the holiday applies to; ['*'] means nationwide.
 * @property {boolean} isNonWorking Whether the day is configured as a non-working day.
 * @property {boolean} defaultNonWorking Default non-working status before user overrides.
 * @property {string} [source] Reference URL for the holiday rule.
 */

export const HolidayCategory = Object.freeze({
  NATIONAL: 'NATIONAL',
  REGIONAL: 'REGIONAL',
  CUSTOM: 'CUSTOM',
  EMPLOYER: 'EMPLOYER',
});

const REQUIRED_STRING_FIELDS = ['id', 'countryCode', 'date'];

/**
 * Validate a holiday object against the shared schema.
 * @param {Holiday} holiday
 * @returns {true}
 * @throws {Error} with a descriptive message when invalid
 */
export function validateHoliday(holiday) {
  if (!holiday || typeof holiday !== 'object') {
    throw new Error('Holiday must be an object');
  }
  for (const field of REQUIRED_STRING_FIELDS) {
    if (typeof holiday[field] !== 'string' || holiday[field].length === 0) {
      throw new Error(`Holiday is missing required string field "${field}"`);
    }
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(holiday.date)) {
    throw new Error(`Holiday "${holiday.id}" has an invalid date: ${holiday.date}`);
  }
  if (!Number.isInteger(holiday.year)) {
    throw new Error(`Holiday "${holiday.id}" is missing an integer year`);
  }
  if (!Object.values(HolidayCategory).includes(holiday.category)) {
    throw new Error(`Holiday "${holiday.id}" has an invalid category: ${holiday.category}`);
  }
  if (typeof holiday.official !== 'boolean') {
    throw new Error(`Holiday "${holiday.id}" is missing boolean "official"`);
  }
  if (!Array.isArray(holiday.regions) || holiday.regions.length === 0) {
    throw new Error(`Holiday "${holiday.id}" is missing regions`);
  }
  if (typeof holiday.isNonWorking !== 'boolean') {
    throw new Error(`Holiday "${holiday.id}" is missing boolean "isNonWorking"`);
  }
  if (!holiday.nameKey && !holiday.name) {
    throw new Error(`Holiday "${holiday.id}" needs a nameKey or a free-text name`);
  }
  return true;
}

/**
 * Apply defaults and validate. The engine receives only normalized holidays.
 * @param {Partial<Holiday>} holiday
 * @returns {Holiday}
 */
export function normalizeHoliday(holiday) {
  const normalized = {
    category: HolidayCategory.NATIONAL,
    official: false,
    regions: ['*'],
    defaultNonWorking: false,
    isNonWorking: false,
    ...holiday,
  };
  normalized.isNonWorking = normalized.overrideNonWorking ?? normalized.defaultNonWorking;
  delete normalized.overrideNonWorking;
  validateHoliday(normalized);
  return normalized;
}
