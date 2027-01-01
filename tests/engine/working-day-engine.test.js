import { describe, it, expect } from 'vitest';
import {
  getDayInfo,
  getMonthDays,
  analyzePeriod,
  expandBookings,
  createDayContext,
  DayStatus,
  BookingType,
} from '../../src/engine/working-day-engine.js';
import { nlContext, syntheticContext, holiday } from '../helpers.js';

describe('working-day-engine statuses', () => {
  it('marks regular working days and weekends', () => {
    const context = syntheticContext();
    const monday = getDayInfo('2025-01-06', context);
    expect(monday.status).toBe(DayStatus.WORKING_DAY);
    expect(monday.leaveRequired).toBe(1);
    expect(monday.isFree).toBe(false);

    const saturday = getDayInfo('2025-01-11', context);
    expect(saturday.status).toBe(DayStatus.WEEKEND);
    expect(saturday.isWeekend).toBe(true);
    expect(saturday.isFree).toBe(true);
    expect(saturday.leaveRequired).toBe(0);
  });

  it('treats a non-working holiday as free without consuming leave', () => {
    const context = nlContext();
    const ascension = getDayInfo('2025-05-29', context); // Hemelvaartsdag, Thursday
    expect(ascension.status).toBe(DayStatus.NON_WORKING_HOLIDAY);
    expect(ascension.isFree).toBe(true);
    expect(ascension.leaveRequired).toBe(0);
  });

  it('does not automatically make Good Friday a day off', () => {
    const context = nlContext();
    const goodFriday = getDayInfo('2025-04-18', context);
    expect(goodFriday.status).toBe(DayStatus.PUBLIC_HOLIDAY);
    expect(goodFriday.isScheduledWorkingDay).toBe(true);
    expect(goodFriday.leaveRequired).toBe(1);
  });

  it('does not double count a public holiday on a Saturday', () => {
    const context = nlContext();
    // Koningsdag 2025 is celebrated on Saturday 26 April.
    const saturday = getDayInfo('2025-04-26', context);
    expect(saturday.isWeekend).toBe(true);
    expect(saturday.hasOfficialHoliday).toBe(true);
    expect(saturday.leaveRequired).toBe(0);
    const analysis = analyzePeriod('2025-04-26', '2025-04-27', context);
    expect(analysis.additionalLeaveDays).toBe(0);
    expect(analysis.weekendDays).toBe(2);
    expect(analysis.nonWorkingHolidayDays).toBe(0); // not a scheduled working day
  });

  it('supports part-time schedules', () => {
    const context = syntheticContext({ workingDays: [1, 2, 4] }); // Mon, Tue, Thu
    const wednesday = getDayInfo('2025-01-08', context);
    expect(wednesday.isScheduledWorkingDay).toBe(false);
    expect(wednesday.status).toBe(DayStatus.WEEKEND);
    expect(wednesday.leaveRequired).toBe(0);
    const thursday = getDayInfo('2025-01-09', context);
    expect(thursday.isScheduledWorkingDay).toBe(true);
    expect(thursday.leaveRequired).toBe(1);
  });

  it('supports custom schedules that include Saturday', () => {
    const context = syntheticContext({ workingDays: [1, 2, 3, 4, 5, 6] });
    const saturday = getDayInfo('2025-01-11', context);
    expect(saturday.isScheduledWorkingDay).toBe(true);
    expect(saturday.leaveRequired).toBe(1);
  });

  it('a holiday on a scheduled Saturday is free and costs no leave', () => {
    const context = syntheticContext({
      workingDays: [1, 2, 3, 4, 5, 6],
      holidays: [holiday({ id: 'sat-holiday', date: '2025-01-11', isNonWorking: true, defaultNonWorking: true })],
    });
    const saturday = getDayInfo('2025-01-11', context);
    expect(saturday.isScheduledWorkingDay).toBe(true);
    expect(saturday.isNonWorkingHoliday).toBe(true);
    expect(saturday.leaveRequired).toBe(0);
  });

  it('marks custom non-working days and recommended leave', () => {
    const context = syntheticContext({
      customNonWorkingDays: ['2025-01-07'],
      recommendedDays: ['2025-01-08'],
    });
    expect(getDayInfo('2025-01-07', context).status).toBe(DayStatus.CUSTOM_NON_WORKING_DAY);
    expect(getDayInfo('2025-01-07', context).leaveRequired).toBe(0);
    expect(getDayInfo('2025-01-08', context).status).toBe(DayStatus.RECOMMENDED_LEAVE);
  });
});

describe('bookings and leave calculation', () => {
  it('a full booking removes the leave requirement', () => {
    const context = nlContext({
      bookings: [{ id: 'b1', startDate: '2025-05-30', endDate: '2025-05-30', type: BookingType.FULL }],
    });
    const friday = getDayInfo('2025-05-30', context);
    expect(friday.status).toBe(DayStatus.BOOKED_LEAVE);
    expect(friday.leaveRequired).toBe(0);
    expect(friday.bookedLeaveUsed).toBe(1);
  });

  it('a half day booking consumes half a leave day', () => {
    const context = syntheticContext({
      bookings: [{ id: 'b1', startDate: '2025-01-06', endDate: '2025-01-06', type: BookingType.HALF_AM }],
    });
    const monday = getDayInfo('2025-01-06', context);
    expect(monday.status).toBe(DayStatus.BOOKED_LEAVE);
    expect(monday.bookedPortion).toBe(0.5);
    expect(monday.leaveRequired).toBe(0.5);
    expect(monday.bookedLeaveUsed).toBe(0.5);
  });

  it('bookings on weekends consume no leave', () => {
    const context = syntheticContext({
      bookings: [{ id: 'b1', startDate: '2025-01-11', endDate: '2025-01-12', type: BookingType.FULL }],
    });
    expect(getDayInfo('2025-01-11', context).bookedLeaveUsed).toBe(0);
  });

  it('never charges a day twice when a booking overlaps a holiday', () => {
    const context = nlContext({
      bookings: [{ id: 'b1', startDate: '2025-05-29', endDate: '2025-05-29', type: BookingType.FULL }],
    });
    // Hemelvaartsdag itself needs no leave; only Friday 30 May does.
    const analysis = analyzePeriod('2025-05-29', '2025-05-30', context);
    expect(analysis.additionalLeaveDays).toBe(1);
    expect(analysis.bookedLeaveValue).toBe(0);
  });

  it('expands overlapping bookings with the highest portion winning', () => {
    const map = expandBookings([
      { id: 'b1', startDate: '2025-01-06', endDate: '2025-01-06', type: BookingType.HALF_AM },
      { id: 'b2', startDate: '2025-01-06', endDate: '2025-01-07', type: BookingType.FULL },
    ]);
    expect(map.get('2025-01-06').type).toBe(BookingType.FULL);
    expect(map.get('2025-01-07').type).toBe(BookingType.FULL);
  });

  it('combines complementary half days into a full day, duplicates stay half', () => {
    const combined = expandBookings([
      { id: 'b1', startDate: '2025-01-06', endDate: '2025-01-06', type: BookingType.HALF_AM },
      { id: 'b2', startDate: '2025-01-06', endDate: '2025-01-06', type: BookingType.HALF_PM },
    ]);
    expect(combined.get('2025-01-06').type).toBe(BookingType.FULL);

    const duplicate = expandBookings([
      { id: 'b1', startDate: '2025-01-06', endDate: '2025-01-06', type: BookingType.HALF_AM },
      { id: 'b2', startDate: '2025-01-06', endDate: '2025-01-06', type: BookingType.HALF_AM },
    ]);
    expect(duplicate.get('2025-01-06').type).toBe(BookingType.HALF_AM);
  });
});

describe('analyzePeriod', () => {
  it('explains the Ascension Day long weekend exactly', () => {
    const context = nlContext();
    const analysis = analyzePeriod('2025-05-29', '2025-06-01', context);
    expect(analysis.totalDays).toBe(4);
    expect(analysis.weekendDays).toBe(2);
    expect(analysis.nonWorkingHolidayDays).toBe(1);
    expect(analysis.additionalLeaveDays).toBe(1); // only Friday 30 May
    expect(analysis.daysOffAfterBooking).toBe(4);
    expect(analysis.efficiency).toBe(4);
    expect(analysis.zeroLeave).toBe(false);
    expect(analysis.holidaysInPeriod.map((holiday) => holiday.id)).toContain('nl-hemelvaartsdag');
  });

  it('detects zero-leave periods', () => {
    const context = nlContext();
    const analysis = analyzePeriod('2025-12-25', '2025-12-28', context);
    expect(analysis.totalDays).toBe(4);
    expect(analysis.additionalLeaveDays).toBe(0);
    expect(analysis.zeroLeave).toBe(true);
    expect(analysis.efficiency).toBeNull();
  });

  it('calculates month days', () => {
    const context = nlContext();
    const days = getMonthDays(2025, 4, context);
    expect(days).toHaveLength(30);
    expect(days[0].date).toBe('2025-04-01');
    expect(days.at(-1).date).toBe('2025-04-30');
  });

  it('creates an empty context with defaults', () => {
    const context = createDayContext();
    expect(getDayInfo('2025-01-06', context).status).toBe(DayStatus.WORKING_DAY);
  });
});
