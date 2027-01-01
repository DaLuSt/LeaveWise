/**
 * Accessibility regression tests: form errors are programmatically linked to
 * their fields (aria-describedby + aria-invalid), notifications use the
 * right live-region role and the skip link is localized.
 * Components render HTML strings, so assertions run without a DOM.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createDefaultState } from '../../src/services/storage-service.js';
import { Translator } from '../../src/i18n/translator.js';
import { createFormatters, renderMessage } from '../../src/components/dom.js';
import { BookingType } from '../../src/engine/working-day-engine.js';
import nl from '../../src/i18n/translations/nl.json';
import en from '../../src/i18n/translations/en.json';
import * as calendar from '../../src/components/calendar.js';
import * as calculator from '../../src/components/vacation-calculator.js';
import * as settings from '../../src/components/settings.js';

function createCtx() {
  const state = createDefaultState(new Date('2025-06-15T12:00:00Z'));
  state.settings.year = 2025;
  const translator = new Translator({ nl, en });
  const ctx = {
    state,
    ui: {},
    lang: 'nl',
    todayISO: '2025-06-15',
    t: (key, params) => translator.t(key, params),
    rerender() {},
    navigate() {},
    updateState(updater) {
      ctx.state = typeof updater === 'function' ? updater(ctx.state) : updater;
    },
    setLanguage(language) {
      translator.setLanguage(language);
      ctx.lang = language;
    },
  };
  Object.assign(ctx, createFormatters(ctx));
  return ctx;
}

let ctx;
beforeEach(() => {
  ctx = createCtx();
});

describe('calculator form errors', () => {
  it('links the desiredDays field to the error message in mode 1', () => {
    calculator.render(ctx);
    ctx.ui.calculator.error = 'validation.desiredDaysPositive';
    ctx.ui.calculator.errorField = 'desiredDays';
    const html = calculator.render(ctx);
    expect(html).toContain('id="calculator-error"');
    expect(html).toMatch(/name="desiredDays"[^>]*aria-describedby="calculator-error"/);
    expect(html).toMatch(/name="desiredDays"[^>]*aria-invalid="true"/);
    expect(html).not.toMatch(/name="maxBudget"[^>]*aria-describedby/);
  });

  it('links the availableDays field to the error message in mode 2', () => {
    calculator.render(ctx);
    ctx.ui.calculator.mode = 'mode2';
    ctx.ui.calculator.error = 'validation.budgetNegative';
    ctx.ui.calculator.errorField = 'availableDays';
    const html = calculator.render(ctx);
    expect(html).toMatch(/name="availableDays"[^>]*aria-describedby="calculator-error"/);
    expect(html).toMatch(/name="availableDays"[^>]*aria-invalid="true"/);
  });

  it('renders no error linkage while there is no error', () => {
    const html = calculator.render(ctx);
    expect(html).not.toContain('calculator-error');
    expect(html).not.toContain('aria-invalid');
  });
});

describe('calendar booking form errors', () => {
  it('links both date fields to the booking error message', () => {
    calendar.render(ctx);
    ctx.ui.calendar.bookingDraft = {
      id: null,
      startDate: '2025-05-29',
      endDate: '2025-05-28',
      type: BookingType.FULL,
      note: '',
    };
    ctx.ui.calendar.error = 'errors.invalidDate';
    const html = calendar.render(ctx);
    expect(html).toContain('id="booking-error"');
    expect(html).toMatch(/name="startDate"[^>]*aria-describedby="booking-error"/);
    expect(html).toMatch(/name="endDate"[^>]*aria-describedby="booking-error"/);
    expect(html).toMatch(/name="startDate"[^>]*aria-invalid="true"/);
  });
});

describe('settings form errors', () => {
  it('links only the year field when the year is invalid', () => {
    settings.render(ctx);
    ctx.ui.settings.error = 'validation.yearInvalid';
    ctx.ui.settings.errorField = 'settings-year';
    const html = settings.render(ctx);
    expect(html).toContain('id="settings-error"');
    expect(html).toMatch(/data-change="settings-year"[^>]*aria-describedby="settings-error"/);
    expect(html).toMatch(/data-change="settings-year"[^>]*aria-invalid="true"/);
    expect(html).not.toMatch(/data-change="settings-allowance"[^>]*aria-invalid/);
  });

  it('links the allowance field when the allowance is negative', () => {
    settings.render(ctx);
    ctx.ui.settings.error = 'validation.negativeNumber';
    ctx.ui.settings.errorField = 'settings-allowance';
    const html = settings.render(ctx);
    expect(html).toMatch(/data-change="settings-allowance"[^>]*aria-describedby="settings-error"/);
    expect(html).not.toMatch(/data-change="settings-year"[^>]*aria-invalid/);
  });

  it('links the working-day checkboxes when no working day remains', () => {
    settings.render(ctx);
    ctx.ui.settings.error = 'validation.required';
    ctx.ui.settings.errorField = 'settings-working-day';
    const html = settings.render(ctx);
    const linked = html.match(/data-change="settings-working-day"[^>]*aria-describedby="settings-error"/g) || [];
    expect(linked.length).toBeGreaterThan(0);
  });

  it('links the custom holiday name field when the name is missing', () => {
    settings.render(ctx);
    ctx.ui.settings.error = 'validation.holidayNameRequired';
    ctx.ui.settings.errorField = 'custom-holiday-name';
    const html = settings.render(ctx);
    expect(html).toMatch(/name="name"[^>]*aria-describedby="settings-error"/);
    expect(html).toMatch(/name="name"[^>]*aria-invalid="true"/);
  });
});

describe('notification roles', () => {
  it('uses role=alert for error messages', () => {
    ctx.ui.message = { textKey: 'settings.resetDone', type: 'error' };
    expect(renderMessage(ctx)).toContain('role="alert"');
  });

  it('uses role=status for success messages', () => {
    ctx.ui.message = { textKey: 'settings.resetDone', type: 'success' };
    expect(renderMessage(ctx)).toContain('role="status"');
  });
});

describe('skip link', () => {
  it('has a translation in Dutch and English', () => {
    expect(nl.app.skipToContent).toBe('Ga naar de inhoud');
    expect(en.app.skipToContent).toBe('Skip to content');
  });

  it('uses the Dutch text as default in index.html', () => {
    const html = readFileSync(fileURLToPath(new URL('../../index.html', import.meta.url)), 'utf8');
    expect(html).toContain('Ga naar de inhoud');
  });
});
