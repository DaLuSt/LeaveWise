/**
 * UI interaction tests: component actions and change handlers are invoked
 * directly with a lightweight context (no DOM required). Form handlers that
 * depend on FormData/HTMLFormElement are covered indirectly through the
 * planning and storage services.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { createDefaultState } from '../../src/services/storage-service.js';
import { getLeaveBalance } from '../../src/services/planning-service.js';
import { Translator } from '../../src/i18n/translator.js';
import { createFormatters } from '../../src/components/dom.js';
import nl from '../../src/i18n/translations/nl.json';
import en from '../../src/i18n/translations/en.json';
import * as calendar from '../../src/components/calendar.js';
import * as calculator from '../../src/components/vacation-calculator.js';
import * as recommendations from '../../src/components/recommendations.js';
import * as settings from '../../src/components/settings.js';
import * as dashboard from '../../src/components/dashboard.js';

function createCtx() {
  const state = createDefaultState(new Date('2025-06-15T12:00:00Z'));
  state.settings.year = 2025;
  const translator = new Translator({ nl, en });
  const ctx = {
    state,
    ui: {},
    lang: 'nl',
    todayISO: '2025-06-15',
    renderCount: 0,
    t: (key, params) => translator.t(key, params),
    rerender() {
      ctx.renderCount += 1;
    },
    navigate() {},
    updateState(updater) {
      ctx.state = typeof updater === 'function' ? updater(ctx.state) : updater;
      ctx.renderCount += 1;
    },
    setLanguage(language) {
      translator.setLanguage(language);
      ctx.lang = language;
      ctx.state = { ...ctx.state, settings: { ...ctx.state.settings, language } };
      ctx.renderCount += 1;
    },
  };
  Object.assign(ctx, createFormatters(ctx));
  return ctx;
}

let ctx;
beforeEach(() => {
  ctx = createCtx();
});

describe('calendar interactions', () => {
  it('selects a range and books it as vacation', () => {
    calendar.render(ctx);
    calendar.actions['calendar-select-day'](ctx, { date: '2025-05-29' });
    calendar.actions['calendar-select-day'](ctx, { date: '2025-06-01' });
    expect(ctx.ui.calendar.rangeStart).toBe('2025-05-29');
    expect(ctx.ui.calendar.rangeEnd).toBe('2025-06-01');

    const html = calendar.render(ctx);
    expect(html).toContain('range-preview');

    calendar.actions['calendar-book-selection'](ctx);
    expect(ctx.state.bookings).toHaveLength(1);
    expect(ctx.state.bookings[0].startDate).toBe('2025-05-29');
    expect(ctx.state.bookings[0].endDate).toBe('2025-06-01');
    // Only Friday 30 May consumes leave (holiday + weekend are free).
    expect(getLeaveBalance(ctx.state).planned).toBe(1);
  });

  it('navigates years and toggles filters', () => {
    calendar.render(ctx);
    calendar.actions['calendar-next-year'](ctx);
    expect(ctx.ui.calendar.year).toBe(2026);
    calendar.actions['calendar-prev-year'](ctx);
    expect(ctx.ui.calendar.year).toBe(2025);
    calendar.changes['calendar-filter'](ctx, { filter: 'holidays' }, null, { checked: false });
    expect(ctx.ui.calendar.filters.holidays).toBe(false);
  });

  it('adds a custom day off from the day details', () => {
    calendar.render(ctx);
    calendar.actions['calendar-select-day'](ctx, { date: '2025-06-17' });
    calendar.actions['calendar-add-custom-day'](ctx);
    expect(ctx.state.customNonWorkingDays).toContain('2025-06-17');
  });
});

describe('calculator interactions', () => {
  it('switches between modes', () => {
    calculator.render(ctx);
    calculator.actions['calc-mode'](ctx, { mode: 'mode2' });
    expect(ctx.ui.calculator.mode).toBe('mode2');
    const html = calculator.render(ctx);
    expect(html).toContain('mode2');
  });
});

describe('recommendation interactions', () => {
  it('adds a recommendation to the calendar without double counting', () => {
    recommendations.render(ctx);
    const ui = ctx.ui.recommendations;
    const key = Object.keys(ui.itemsByKey)[0];
    const candidate = ui.itemsByKey[key];
    recommendations.actions['rec-add'](ctx, { key });
    expect(ctx.state.bookings.length).toBeGreaterThan(0);
    // Re-applying the same recommendation adds no duplicate leave.
    const plannedAfterFirst = getLeaveBalance(ctx.state).planned;
    recommendations.actions['rec-add'](ctx, { key: candidate.key });
    expect(getLeaveBalance(ctx.state).planned).toBe(plannedAfterFirst);
  });

  it('rejects and restores recommendations', () => {
    recommendations.render(ctx);
    const key = Object.keys(ctx.ui.recommendations.itemsByKey)[0];
    recommendations.actions['rec-reject'](ctx, { key });
    expect(ctx.state.rejectedRecommendations).toContain(key);
    recommendations.actions['rec-undo-reject'](ctx, { key });
    expect(ctx.state.rejectedRecommendations).not.toContain(key);
  });

  it('switches tabs and annual plan priority', () => {
    recommendations.render(ctx);
    recommendations.actions['rec-tab'](ctx, { tab: 'ANNUAL_PLAN' });
    const html = recommendations.render(ctx);
    expect(html).toContain('Totaal vrije dagen in het plan');
    recommendations.changes['rec-priority'](ctx, {}, null, { value: 'TOTAL_DAYS' });
    expect(ctx.ui.recommendations.priority).toBe('TOTAL_DAYS');
  });
});

describe('dashboard quick settings', () => {
  it('offers language and country selection on the dashboard', () => {
    const html = dashboard.render(ctx);
    expect(html).toContain('quick-settings');
    expect(html).toContain('data-change="settings-language"');
    expect(html).toContain('data-change="settings-country"');
    expect(html).toContain('data-country-search="dashboard-country"');
  });

  it('switches country from the dashboard selector', () => {
    settings.changes['settings-country'](ctx, {}, null, { value: 'FR' });
    expect(ctx.state.settings.country).toBe('FR');
    expect(ctx.state.settings.region).toBe('');
    const html = dashboard.render(ctx);
    expect(html).not.toContain('undefined');
  });
});

describe('settings interactions', () => {
  it('offers country search in the settings selector', () => {
    const html = settings.render(ctx);
    expect(html).toContain('data-country-search="settings-country"');
  });

  it('switches the interface language without changing holidays', () => {
    settings.changes['settings-language'](ctx, {}, null, { value: 'en' });
    expect(ctx.lang).toBe('en');
    expect(ctx.state.settings.language).toBe('en');
    expect(ctx.state.settings.country).toBe('NL');
    const html = dashboard.render(ctx);
    expect(html).toContain('Total leave allowance');
    expect(ctx.state.settings.country).toBe('NL');
  });

  it('updates the working week and protects the last working day', () => {
    settings.changes['settings-working-day'](ctx, { day: '6' }, null, { checked: true });
    expect(ctx.state.settings.workingDays).toContain(6);
    // Uncheck all days: the last one is protected with a validation error.
    for (const day of [1, 2, 3, 4, 5, 6]) {
      settings.changes['settings-working-day'](ctx, { day: String(day) }, null, { checked: false });
    }
    expect(ctx.state.settings.workingDays.length).toBeGreaterThan(0);
    expect(ctx.ui.settings.error).toBe('validation.required');
  });

  it('updates holiday overrides and the liberation policy', () => {
    settings.changes['settings-holiday-override'](ctx, { id: 'nl-goede-vrijdag' }, null, { checked: true });
    expect(ctx.state.settings.holidayOverrides['nl-goede-vrijdag'].nonWorking).toBe(true);
    settings.changes['settings-liberation-policy'](ctx, {}, null, { value: 'NEVER' });
    expect(ctx.state.settings.liberationDayPolicy.type).toBe('NEVER');
  });
});

describe('issue #4: half-day quick actions and hour/employer settings', () => {
  it('creates half-day bookings from the calendar quick actions', () => {
    calendar.render(ctx);
    calendar.actions['calendar-select-day'](ctx, { date: '2025-05-29' });
    calendar.actions['calendar-book-half'](ctx, { type: 'HALF_AM' });
    expect(ctx.state.bookings).toHaveLength(1);
    expect(ctx.state.bookings[0].type).toBe('HALF_AM');
    expect(ctx.state.bookings[0].startDate).toBe('2025-05-29');
    expect(ctx.state.bookings[0].endDate).toBe('2025-05-29');
  });

  it('combines complementary half days, edits and removes bookings', async () => {
    const { expandBookings } = await import('../../src/engine/working-day-engine.js');
    calendar.render(ctx);
    calendar.actions['calendar-select-day'](ctx, { date: '2025-05-29' });
    calendar.actions['calendar-book-half'](ctx, { type: 'HALF_AM' });
    calendar.actions['calendar-book-half'](ctx, { type: 'HALF_PM' });
    expect(ctx.state.bookings).toHaveLength(2);
    expect(expandBookings(ctx.state.bookings).get('2025-05-29').portion).toBe(1);

    const id = ctx.state.bookings[0].id;
    calendar.actions['calendar-edit-booking'](ctx, { id });
    expect(ctx.ui.calendar.bookingDraft.type).toBe('HALF_AM');
    calendar.actions['calendar-remove-booking'](ctx, { id });
    expect(ctx.state.bookings).toHaveLength(1);
  });

  it('renders half-day quick actions only when no booking exists', () => {
    calendar.render(ctx);
    ctx.ui.calendar.selectedDate = '2025-05-29';
    expect(calendar.render(ctx)).toContain('calendar-book-half');
    ctx.state = {
      ...ctx.state,
      bookings: [{ id: 'b1', startDate: '2025-05-29', endDate: '2025-05-29', type: 'FULL' }],
    };
    expect(calendar.render(ctx)).not.toContain('calendar-book-half');
  });

  it('renders the booking form with an hours field', () => {
    calendar.render(ctx);
    calendar.actions['calendar-select-day'](ctx, { date: '2025-05-29' });
    calendar.actions['calendar-add-booking'](ctx);
    expect(calendar.render(ctx)).toContain('name="hours"');
  });

  it('updates work hours per weekday in settings', () => {
    settings.render(ctx);
    settings.changes['settings-work-hours'](ctx, { day: '5' }, null, { value: '6' });
    expect(ctx.state.settings.workHours[5]).toBe(6);
  });

  it('rejects negative work hours with a linked error field', () => {
    settings.render(ctx);
    settings.changes['settings-work-hours'](ctx, { day: '5' }, null, { value: '-2' });
    expect(ctx.ui.settings.error).toBe('validation.negativeNumber');
    expect(ctx.ui.settings.errorField).toBe('settings-work-hours');
    const html = settings.render(ctx);
    expect(html).toContain('id="settings-error"');
    expect(html).toMatch(/data-change="settings-work-hours"[^>]*aria-describedby="settings-error"/);
  });

  it('renders the employer days section and work hour inputs', () => {
    const html = settings.render(ctx);
    expect(html).toContain('data-form="employer-holiday"');
    expect(html).toContain('data-change="settings-work-hours"');
  });

  it('removes employer days from the settings UI', async () => {
    const { addEmployerHoliday } = await import('../../src/app/state.js');
    ctx.updateState((state) => addEmployerHoliday(state, { id: 'emp1', date: '2025-03-14', name: 'Bedags' }));
    expect(ctx.state.employerHolidays).toHaveLength(1);
    settings.render(ctx);
    settings.actions['settings-remove-employer-day'](ctx, { id: 'emp1' });
    expect(ctx.state.employerHolidays).toHaveLength(0);
  });
});

describe('annual plan preference interactions', () => {
  it('renders and updates saved month and custom period filters', () => {
    recommendations.actions['rec-tab'](ctx, { tab: 'ANNUAL_PLAN' });
    let html = recommendations.render(ctx);
    expect(html).toContain('data-form="rec-preferred-period"');
    recommendations.actions['rec-toggle-preferences'](ctx);
    html = recommendations.render(ctx);
    expect(html).toContain('<details class="preference-panel" open>');
    recommendations.changes['rec-preferred-month'](ctx, { month: '7' }, null, { checked: true });
    expect(ctx.state.settings.optimization.preferredMonths).toEqual([7]);
    ctx.state.settings.optimization.preferredPeriods = [
      { startDate: '2025-07-01', endDate: '2025-07-31' },
    ];
    html = recommendations.render(ctx);
    expect(html).toContain('data-action="rec-remove-preferred-period"');
    recommendations.actions['rec-remove-preferred-period'](ctx, { index: 0 });
    expect(ctx.state.settings.optimization.preferredPeriods).toEqual([]);
    recommendations.actions['rec-clear-preferences'](ctx);
    expect(ctx.state.settings.optimization.preferredMonths).toEqual([]);
  });
});
