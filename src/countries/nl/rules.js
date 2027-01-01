/**
 * Netherlands-specific holiday rules.
 *
 * Important employment rule: an official public holiday does NOT automatically
 * mean an employee has a day off. The collective labour agreement (CAO),
 * employment contract or employer policy determines this. Therefore every
 * holiday has a configurable non-working status; the defaults below are
 * planning assumptions, not legal advice.
 */

export const LiberationPolicyType = Object.freeze({
  EVERY_YEAR: 'EVERY_YEAR',
  EVERY_FIVE_YEARS: 'EVERY_FIVE_YEARS',
  SPECIFIED_YEARS: 'SPECIFIED_YEARS',
  NEVER: 'NEVER',
});

/**
 * Default policy for Bevrijdingsdag (Liberation Day, 5 May).
 * Assumption: day off in lustrum years (anchor 2020). Users can change this
 * in settings to every year, specific years, or never.
 * @type {{type: string, anchorYear: number, years: number[]}}
 */
export const DEFAULT_LIBERATION_POLICY = Object.freeze({
  type: LiberationPolicyType.EVERY_FIVE_YEARS,
  anchorYear: 2020,
  years: [],
});

/**
 * Determine whether Liberation Day is a non-working day in a given year,
 * according to the configured policy.
 * @param {{type: string, anchorYear?: number, years?: number[]}} policy
 * @param {number} year
 * @returns {boolean}
 */
export function isLiberationDayOff(policy, year) {
  const p = { ...DEFAULT_LIBERATION_POLICY, ...policy };
  switch (p.type) {
    case LiberationPolicyType.EVERY_YEAR:
      return true;
    case LiberationPolicyType.NEVER:
      return false;
    case LiberationPolicyType.EVERY_FIVE_YEARS: {
      const anchor = Number.isInteger(p.anchorYear) ? p.anchorYear : DEFAULT_LIBERATION_POLICY.anchorYear;
      return (year - anchor) % 5 === 0;
    }
    case LiberationPolicyType.SPECIFIED_YEARS:
      return Array.isArray(p.years) && p.years.includes(year);
    default:
      return false;
  }
}

/**
 * King's Day (Koningsdag) is celebrated on 27 April.
 * When 27 April falls on a Sunday, it is celebrated on Saturday 26 April.
 * @param {number} year
 * @returns {string} ISO date
 */
export function getKingsDayDate(year) {
  const april27 = `${year}-04-27`;
  // getUTCDay: 0 = Sunday
  const weekday = new Date(Date.UTC(year, 3, 27)).getUTCDay();
  if (weekday === 0) {
    return `${year}-04-26`;
  }
  return april27;
}
