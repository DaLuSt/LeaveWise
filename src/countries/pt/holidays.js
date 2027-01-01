import {
  addDays,
  daysInMonth,
  getISOWeekday,
} from '../../engine/date-utils.js';
import {
  getCarnivalTuesday,
  getEasterSunday,
  getGoodFriday,
} from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import {
  PORTUGAL_HOLIDAYS_URL,
  PORTUGAL_MUNICIPAL_DATA_URL,
} from './config.js';
import { ptMunicipalities } from './municipalities.js';
import {
  getPortugueseMunicipality,
  ptMunicipalityRegionCode,
} from './regions.js';

const NATIONAL_SOURCE = PORTUGAL_HOLIDAYS_URL;
const MUNICIPAL_SOURCE = PORTUGAL_MUNICIPAL_DATA_URL;
const AZORES_SOURCE = 'https://diariodarepublica.pt/dr/detalhe/decreto-regional/13-1980-470865';
const MADEIRA_AUTONOMY_SOURCE = 'https://diariodarepublica.pt/dr/detalhe/decreto-legislativo-regional/17-2024-900164436';
const MADEIRA_REGION_SOURCE = 'https://diariodarepublica.pt/dr/detalhe/decreto-regional/27-1979-363277';
const MADEIRA_OITAVA_SOURCE = 'https://diariodarepublica.pt/dr/detalhe/diario-republica/258-2002-118636';

function makeHoliday(id, nameKey, date, options = {}) {
  return {
    id,
    countryCode: 'PT',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: options.category || HolidayCategory.NATIONAL,
    official: options.official !== false,
    regions: options.regions || ['*'],
    defaultNonWorking: options.defaultNonWorking !== false,
    isNonWorking: options.defaultNonWorking !== false,
    source: options.source || NATIONAL_SOURCE,
    ...(options.verificationNote ? { verificationNote: options.verificationNote } : {}),
  };
}

function pad(value) {
  return String(value).padStart(2, '0');
}

function weekdayRuleDate(year, rule) {
  let date;
  if (rule.ordem === -1) {
    date = `${year}-${pad(rule.mes)}-${pad(daysInMonth(year, rule.mes))}`;
    date = addDays(date, -((getISOWeekday(date) - rule.dia_semana + 7) % 7));
  } else {
    const first = `${year}-${pad(rule.mes)}-01`;
    const offset = (rule.dia_semana - getISOWeekday(first) + 7) % 7;
    date = addDays(first, offset + (rule.ordem - 1) * 7);
  }
  return addDays(date, rule.dias || 0);
}

function municipalDate(year, municipality) {
  const rule = municipality.rule;
  if (rule.tipo === 'fixo') {
    return `${year}-${rule.data}`;
  }
  if (rule.tipo === 'pascoa') {
    return addDays(getEasterSunday(year), rule.dias);
  }
  if (rule.tipo === 'semana') {
    return weekdayRuleDate(year, rule);
  }
  throw new Error(`Unknown Portuguese municipal date rule: ${rule.tipo}`);
}

function carnivalHoliday(year) {
  return makeHoliday(
    'pt-carnaval',
    'holidays.pt-carnaval',
    getCarnivalTuesday(year),
    {
      category: HolidayCategory.REGIONAL,
      official: false,
      regions: ['PT-NAC'],
      defaultNonWorking: false,
    },
  );
}

function autonomousHolidays(year) {
  const holidays = [
    makeHoliday(
      'pt-acores-dia-regio',
      'holidays.pt-acores-dia-regio',
      addDays(getEasterSunday(year), 50),
      {
        category: HolidayCategory.REGIONAL,
        regions: ['PT-ACORES'],
        defaultNonWorking: false,
        source: AZORES_SOURCE,
      },
    ),
    makeHoliday(
      'pt-madeira-autonomia',
      'holidays.pt-madeira-autonomia',
      `${year}-04-02`,
      {
        category: HolidayCategory.REGIONAL,
        regions: ['PT-MADEIRA'],
        defaultNonWorking: false,
        source: MADEIRA_AUTONOMY_SOURCE,
      },
    ),
    makeHoliday(
      'pt-madeira-dia-regio',
      'holidays.pt-madeira-dia-regio',
      `${year}-07-01`,
      {
        category: HolidayCategory.REGIONAL,
        regions: ['PT-MADEIRA'],
        defaultNonWorking: false,
        source: MADEIRA_REGION_SOURCE,
      },
    ),
    makeHoliday(
      'pt-primeira-oitava',
      'holidays.pt-primeira-oitava',
      `${year}-12-26`,
      {
        category: HolidayCategory.REGIONAL,
        regions: ['PT-MADEIRA'],
        defaultNonWorking: false,
        source: MADEIRA_OITAVA_SOURCE,
      },
    ),
  ];
  return holidays.filter((holiday) => holiday.id !== 'pt-madeira-autonomia' || year >= 2025);
}

function municipalHoliday(year, municipality) {
  return makeHoliday(
    `pt-municipal-${municipality.id}`,
    `holidays.pt-municipal-${municipality.id}`,
    municipalDate(year, municipality),
    {
      category: HolidayCategory.REGIONAL,
      official: false,
      regions: [ptMunicipalityRegionCode(municipality)],
      defaultNonWorking: false,
      source: municipality.source || MUNICIPAL_SOURCE,
      verificationNote: municipality.verificationNote,
    },
  );
}

function nationalHolidays(year) {
  return [
    makeHoliday('pt-nieuwjaarsdag', 'holidays.pt-nieuwjaarsdag', `${year}-01-01`),
    makeHoliday('pt-goede-vrijdag', 'holidays.pt-goede-vrijdag', getGoodFriday(year)),
    makeHoliday('pt-eerste-paasdag', 'holidays.pt-eerste-paasdag', getEasterSunday(year)),
    makeHoliday('pt-vrijheidsdag', 'holidays.pt-vrijheidsdag', `${year}-04-25`),
    makeHoliday('pt-arbeid', 'holidays.pt-arbeid', `${year}-05-01`),
    makeHoliday('pt-corpus-christi', 'holidays.pt-corpus-christi', addDays(getEasterSunday(year), 60)),
    makeHoliday('pt-dag-van-portugal', 'holidays.pt-dag-van-portugal', `${year}-06-10`),
    makeHoliday('pt-olv-hemelvaart', 'holidays.pt-olv-hemelvaart', `${year}-08-15`),
    makeHoliday('pt-republiekdag', 'holidays.pt-republiekdag', `${year}-10-05`),
    makeHoliday('pt-allerheiligen', 'holidays.pt-allerheiligen', `${year}-11-01`),
    makeHoliday('pt-restauratie-onafhankelijkheid', 'holidays.pt-restauratie-onafhankelijkheid', `${year}-12-01`),
    makeHoliday('pt-onbevlekte-ontvangenis', 'holidays.pt-onbevlekte-ontvangenis', `${year}-12-08`),
    makeHoliday('pt-kerstmis', 'holidays.pt-kerstmis', `${year}-12-25`),
  ].sort((a, b) => a.date.localeCompare(b.date));
}

export function getPortugueseHolidaysForYear(year, settings = {}) {
  const holidays = nationalHolidays(year);
  if (settings.region) {
    const ids = new Set(holidays.map((holiday) => holiday.id));
    for (const holiday of getPortugueseRegionHolidays(year, settings.region)) {
      if (!ids.has(holiday.id)) {
        holidays.push(holiday);
        ids.add(holiday.id);
      }
    }
  }
  return holidays.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

export function getPortugueseRegionalHolidaysForYear(year) {
  return [
    carnivalHoliday(year),
    ...autonomousHolidays(year),
    ...ptMunicipalities.map((municipality) => municipalHoliday(year, municipality)),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

export function getPortugueseRegionHolidays(year, regionCode) {
  if (regionCode === 'PT-NAC') {
    return [carnivalHoliday(year)];
  }
  if (regionCode === 'PT-ACORES' || regionCode === 'PT-MADEIRA') {
    return autonomousHolidays(year).filter((holiday) => holiday.regions.includes(regionCode));
  }
  const municipality = getPortugueseMunicipality(regionCode);
  if (!municipality) {
    return [];
  }
  const holidays = [municipalHoliday(year, municipality)];
  const autonomousRegion = municipality.district === 'Açores'
    ? 'PT-ACORES'
    : municipality.district === 'Madeira'
      ? 'PT-MADEIRA'
      : null;
  if (autonomousRegion) {
    holidays.push(...autonomousHolidays(year).filter((holiday) => holiday.regions.includes(autonomousRegion)));
  }
  return holidays;
}
