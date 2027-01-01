/**
 * Deterministic tests for hour-based leave (issue #4): bookings with an
 * explicit `hours` value are converted to day portions with the weekday's
 * contracted work hours, next to the existing 0.5/1-day model.
 */

import { describe, it, expect } from 'vitest';
import { getDayInfo, analyzePeriod, expandBookings, BookingType } from '../../src/engine/working-day-engine.js';
import { syntheticContext, holiday } from '../helpers.js';

describe('hour-based leave on a default 8-hour day', () => {
  it('converts 3 hours to a 0.375 day portion and leaves 5 hours required', () => {
    const context = syntheticContext({
      bookings: [{ id: 'b1', startDate: '2025-01-06', endDate: '2025-01-06', hours: 3 }],
    });
    const info = getDayInfo('2025-01-06', context);
    expect(info.workHours).toBe(8);
    expect(info.bookedPortion).toBe(0.375);
    expect(info.bookedHours).toBe(3);
    expect(info.bookedLeaveUsed).toBe(0.375);
    expect(info.leaveRequiredHours).toBe(5);
    expect(info.leaveRequired).toBe(0.625);
    expect(info.status).toBe('BOOKED_LEAVE');
    expect(info.isFree).toBe(false);
  });

  it('treats a full 8-hour booking as a fully free day', () => {
    const context = syntheticContext({
      bookings: [{ id: 'b1', startDate: '2025-01-06', endDate: '2025-01-06', hours: 8 }],
    });
    const info = getDayInfo('2025-01-06', context);
    expect(info.bookedPortion).toBe(1);
    expect(info.isFree).toBe(true);
    expect(info.leaveRequired).toBe(0);
    expect(info.bookedLeaveUsed).toBe(1);
  });

  it('caps hour bookings above the contracted hours at a full day', () => {
    const context = syntheticContext({
      bookings: [{ id: 'b1', startDate: '2025-01-06', endDate: '2025-01-06', hours: 12 }],
    });
    expect(getDayInfo('2025-01-06', context).bookedPortion).toBe(1);
  });
});

describe('hour-based leave with custom work hours', () => {
  it('uses the weekday work hours (Friday 4 hours)', () => {
    const context = syntheticContext({
      workHoursByWeekday: { 5: 4 },
      bookings: [{ id: 'b1', startDate: '2025-01-10', endDate: '2025-01-10', hours: 2 }], // Friday
    });
    const info = getDayInfo('2025-01-10', context);
    expect(info.workHours).toBe(4);
    expect(info.bookedPortion).toBe(0.5);
    expect(info.bookedHours).toBe(2);
    expect(info.leaveRequired).toBe(0.5);
    expect(info.leaveRequiredHours).toBe(2);
  });

  it('does not consume leave on a non-working day', () => {
    const context = syntheticContext({
      bookings: [{ id: 'b1', startDate: '2025-01-11', endDate: '2025-01-11', hours: 3 }], // Saturday
    });
    const info = getDayInfo('2025-01-11', context);
    expect(info.workHours).toBe(0);
    expect(info.bookedLeaveUsed).toBe(0);
    expect(info.leaveRequired).toBe(0);
    expect(info.leaveRequiredHours).toBe(0);
  });

  it('does not consume leave on a non-working holiday', () => {
    const context = syntheticContext({
      holidays: [holiday({ id: 'h1', date: '2025-01-06', isNonWorking: true })],
      bookings: [{ id: 'b1', startDate: '2025-01-06', endDate: '2025-01-06', hours: 3 }],
    });
    const info = getDayInfo('2025-01-06', context);
    expect(info.leaveRequired).toBe(0);
    expect(info.leaveRequiredHours).toBe(0);
    expect(info.bookedLeaveUsed).toBe(0);
  });
});

describe('hour-based leave in period analysis', () => {
  it('reports fractional leave days and hours without double counting', () => {
    const context = syntheticContext({
      bookings: [{ id: 'b1', startDate: '2025-01-06', endDate: '2025-01-06', hours: 3 }],
    });
    const analysis = analyzePeriod('2025-01-06', '2025-01-06', context);
    expect(analysis.additionalLeaveDays).toBe(0.625);
    expect(analysis.additionalLeaveHours).toBe(5);
    expect(analysis.bookedLeaveValue).toBe(0.375);
    expect(analysis.bookedLeaveHours).toBe(3);
    expect(analysis.zeroLeave).toBe(false);
  });

  it('adds explicit hours to a complementary half day up to a full day', () => {
    const bookings = expandBookings([
      { id: 'b1', startDate: '2025-01-06', endDate: '2025-01-06', type: BookingType.HALF_AM },
      { id: 'b2', startDate: '2025-01-06', endDate: '2025-01-06', hours: 4 },
    ]);
    expect(bookings.get('2025-01-06').portion).toBe(1);
  });

  it('keeps identical half-day bookings from adding extra leave', () => {
    const bookings = expandBookings([
      { id: 'b1', startDate: '2025-01-06', endDate: '2025-01-06', type: BookingType.HALF_AM },
      { id: 'b2', startDate: '2025-01-06', endDate: '2025-01-06', type: BookingType.HALF_AM },
    ]);
    expect(bookings.get('2025-01-06').portion).toBe(0.5);
  });
});
