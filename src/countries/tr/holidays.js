import { addDays } from '../../engine/date-utils.js';
import { getGregorianDatesForIslamicDate } from '../../engine/islamic-calendar.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { TURKIYE_DIYANET_URL, TURKIYE_HOLIDAYS_URL } from './config.js';

function holiday(id, nameKey, date, options = {}) {
  const halfDay = options.halfDay === true;
  return {
    id,
    countryCode: 'TR',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: HolidayCategory.NATIONAL,
    official: true,
    regions: ['*'],
    defaultNonWorking: !halfDay,
    isNonWorking: !halfDay,
    source: options.source || TURKIYE_HOLIDAYS_URL,
    ...(halfDay ? { halfDay: true, startTime: '13:00' } : {}),
  };
}

function addFeast(holidays, year, { id, nameKeys, month, day, count }) {
  for (const startYear of [year - 1, year, year + 1]) {
    const starts = getGregorianDatesForIslamicDate(startYear, month, day);
    for (const start of starts) {
      const suffix = startYear === year && starts.length === 1 ? '' : `-${start}`;
      const entries = [
        { id: `${id}-arefe${suffix}`, nameKey: nameKeys.arefe, date: addDays(start, -1), halfDay: true },
        ...Array.from({ length: count }, (_, index) => ({
          id: `${id}-${index + 1}${suffix}`,
          nameKey: nameKeys.days[index],
          date: addDays(start, index),
          halfDay: false,
        })),
      ];
      for (const entry of entries) {
        if (Number(entry.date.slice(0, 4)) !== year) continue;
        holidays.push(holiday(entry.id, entry.nameKey, entry.date, {
          halfDay: entry.halfDay,
          source: TURKIYE_DIYANET_URL,
        }));
      }
    }
  }
}

export function getTurkishHolidaysForYear(year) {
  const holidays = [
    holiday('tr-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('tr-ulusal-egemenlik', 'holidays.tr-ulusal-egemenlik', `${year}-04-23`),
    holiday('tr-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('tr-ataturk', 'holidays.tr-ataturk', `${year}-05-19`),
    holiday('tr-democratie', 'holidays.tr-democratie', `${year}-07-15`),
    holiday('tr-zafer', 'holidays.tr-zafer', `${year}-08-30`),
    holiday('tr-cumhuriyet-arefe', 'holidays.tr-cumhuriyet-arefe', `${year}-10-28`, { halfDay: true }),
    holiday('tr-cumhuriyet', 'holidays.tr-cumhuriyet', `${year}-10-29`),
  ];

  addFeast(holidays, year, {
    id: 'tr-ramazan',
    nameKeys: {
      arefe: 'holidays.tr-ramazan-arefe',
      days: ['holidays.tr-ramazan-1', 'holidays.tr-ramazan-2', 'holidays.tr-ramazan-3'],
    },
    month: 10,
    day: 1,
    count: 3,
  });
  addFeast(holidays, year, {
    id: 'tr-kurban',
    nameKeys: {
      arefe: 'holidays.tr-kurban-arefe',
      days: ['holidays.tr-kurban-1', 'holidays.tr-kurban-2', 'holidays.tr-kurban-3', 'holidays.tr-kurban-4'],
    },
    month: 12,
    day: 10,
    count: 4,
  });

  return holidays.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}
