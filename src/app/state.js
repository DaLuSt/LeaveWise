/**
 * Application state: a tiny observable store plus pure state actions.
 * All actions return a new state object; persistence happens through the
 * storage service in the caller.
 */

import { createDefaultState } from '../services/storage-service.js';
import { BookingType } from '../engine/working-day-engine.js';

/**
 * @param {Object} options
 * @param {Object} options.initialState
 * @param {(state: Object) => void} [options.onChange] called after every change (persist)
 */
export function createStore({ initialState, onChange }) {
  let state = initialState;
  const listeners = new Set();
  return {
    getState() {
      return state;
    },
    setState(updater) {
      state = typeof updater === 'function' ? updater(state) : updater;
      for (const listener of listeners) listener(state);
      if (onChange) onChange(state);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** @returns {Object} new state with merged settings patch */
export function updateSettings(state, patch) {
  return {
    ...state,
    settings: { ...state.settings, ...patch },
  };
}

/** @returns {Object} new state with an added booking */
export function addBooking(state, booking) {
  const entry = {
    id: booking.id || `booking-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: BookingType.FULL,
    note: '',
    ...booking,
  };
  return { ...state, bookings: [...state.bookings, entry] };
}

/** @returns {Object} new state with an updated booking */
export function updateBooking(state, id, patch) {
  return {
    ...state,
    bookings: state.bookings.map((booking) => (booking.id === id ? { ...booking, ...patch, id } : booking)),
  };
}

/** @returns {Object} new state without the booking */
export function removeBooking(state, id) {
  return { ...state, bookings: state.bookings.filter((booking) => booking.id !== id) };
}

/** @returns {Object} new state with a custom holiday added */
export function addCustomHoliday(state, holiday) {
  const entry = {
    id: holiday.id || `custom-${holiday.date}-${Math.random().toString(36).slice(2, 8)}`,
    isNonWorking: true,
    ...holiday,
  };
  return { ...state, customHolidays: [...state.customHolidays, entry] };
}

/** @returns {Object} new state without the custom holiday */
export function removeCustomHoliday(state, id) {
  return { ...state, customHolidays: state.customHolidays.filter((holiday) => holiday.id !== id) };
}

/** @returns {Object} new state with an employer-specific day off added */
export function addEmployerHoliday(state, holiday) {
  const entry = {
    id: holiday.id || `employer-${holiday.date}-${Math.random().toString(36).slice(2, 8)}`,
    isNonWorking: true,
    ...holiday,
  };
  return { ...state, employerHolidays: [...(state.employerHolidays || []), entry] };
}

/** @returns {Object} new state without an employer-specific day off */
export function removeEmployerHoliday(state, id) {
  return {
    ...state,
    employerHolidays: (state.employerHolidays || []).filter((holiday) => holiday.id !== id),
  };
}

/** @returns {Object} new state with a custom non-working day added */
export function addCustomNonWorkingDay(state, iso) {
  if (state.customNonWorkingDays.includes(iso)) return state;
  return { ...state, customNonWorkingDays: [...state.customNonWorkingDays, iso] };
}

/** @returns {Object} new state without the custom non-working day */
export function removeCustomNonWorkingDay(state, iso) {
  return {
    ...state,
    customNonWorkingDays: state.customNonWorkingDays.filter((date) => date !== iso),
  };
}

/** @returns {Object} new state with a recommendation key rejected */
export function rejectRecommendation(state, key) {
  if (state.rejectedRecommendations.includes(key)) return state;
  return { ...state, rejectedRecommendations: [...state.rejectedRecommendations, key] };
}

/** @returns {Object} new state with a recommendation key restored */
export function undoRejectRecommendation(state, key) {
  return {
    ...state,
    rejectedRecommendations: state.rejectedRecommendations.filter((entry) => entry !== key),
  };
}

/** @returns {Object} fresh default state (used after confirmed reset) */
export function resetAllState(now = new Date()) {
  return createDefaultState(now);
}
