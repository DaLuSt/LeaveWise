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
