import { describe, it, expect } from 'vitest';
import { bookingsToCSV, buildICS, collectCalendarEvents } from '../../src/services/export-service.js';

const labels = {
  startDate: 'Startdatum',
  endDate: 'Einddatum',
  type: 'Type',
  note: 'Notitie',
  total: 'Totaal',
  fullDay: 'Hele dag',
  halfAm: 'Ochtend',
  halfPm: 'Middag',
};

describe('export service - CSV', () => {
  it('exports bookings with a total leave summary', () => {
    const csv = bookingsToCSV(
      [
        { startDate: '2025-05-30', endDate: '2025-05-30', type: 'FULL', note: 'Verlengd weekend' },
        { startDate: '2025-07-14', endDate: '2025-07-18', type: 'FULL' },
        { startDate: '2025-08-01', endDate: '2025-08-01', type: 'HALF_AM' },
      ],
      labels,
    );
    const lines = csv.split('\r\n');
    expect(lines[0]).toBe('Startdatum,Einddatum,Type,Notitie');
    expect(lines[1]).toBe('2025-05-30,2025-05-30,Hele dag,Verlengd weekend');
    expect(lines[2]).toBe('2025-07-14,2025-07-18,Hele dag,');
    expect(lines[3]).toBe('2025-08-01,2025-08-01,Ochtend,');
    // Total: 1 + 5 + 0.5 = 6.5 leave days.
    expect(lines[4]).toBe('Totaal,,6.5,');
  });

  it('escapes CSV values containing commas and quotes', () => {
    const csv = bookingsToCSV(
      [{ startDate: '2025-05-30', endDate: '2025-05-30', type: 'FULL', note: 'Dag "vrij", hooray' }],
      labels,
    );
    expect(csv).toContain('"Dag ""vrij"", hooray"');
  });
});

describe('export service - iCalendar', () => {
  const now = new Date('2025-01-15T10:00:00Z');

  it('builds all-day events with exclusive DTEND', () => {
    const ics = buildICS(
      [{ id: 'b1', startDate: '2025-05-30', endDate: '2025-06-01', summary: 'Vakantie' }],
      now,
    );
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('VERSION:2.0');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('UID:b1@holiday-optimizer');
    expect(ics).toContain('DTSTART;VALUE=DATE:20250530');
    expect(ics).toContain('DTEND;VALUE=DATE:20250602'); // day after end date
    expect(ics).toContain('SUMMARY:Vakantie');
    expect(ics).toContain('DTSTAMP:20250115T100000Z');
    expect(ics.trim().endsWith('END:VCALENDAR')).toBe(true);
  });

  it('escapes ICS text values', () => {
    const ics = buildICS(
      [{ id: 'b1', startDate: '2025-05-30', endDate: '2025-05-30', summary: 'Dag, vrij; hooray' }],
      now,
    );
    expect(ics).toContain('SUMMARY:Dag\\, vrij\\; hooray');
  });

  it('collects events per category', () => {
    const events = collectCalendarEvents(
      {
        bookings: [{ id: 'b1', startDate: '2025-05-30', endDate: '2025-05-30', note: 'nota' }],
        holidays: [{ id: 'h1', date: '2025-05-29', name: 'Hemelvaartsdag' }],
        customNonWorkingDays: ['2025-12-24'],
      },
      { vacation: 'Vakantie', dayOff: 'Vrije dag' },
    );
    expect(events).toHaveLength(3);
    expect(events.map((event) => event.summary)).toEqual(['Vakantie', 'Hemelvaartsdag', 'Vrije dag']);
    expect(events[0].description).toBe('nota');
  });
});
