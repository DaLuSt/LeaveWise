# Architecture & Technical Decisions

Holiday Optimizer / Vakantieplanner is a static, dependency-free (at runtime)
web application built with HTML5, CSS3 and vanilla JavaScript ES modules.
This document records the important architectural decisions. The README
contains the Dutch user-facing documentation.

## Layered architecture

```text
Presentation   src/components/*        Dashboard, calendar, calculator,
                                       recommendations, settings
Application    src/app/*, src/main.js  Initialization, hash router, observable
                                       store + pure actions, persistence wiring
Services       src/services/*          planning facade, versioned storage,
                                       export (CSV/ICS), import validation
Domain         src/engine/*            Date utils, Easter, holidays resolution,
                                       working days, vacation calculator,
                                       optimization, portfolio, ranking
Country        src/countries/*         Registry, country interface, shared
                                       holiday schema, NL module
i18n           src/i18n/*              Translator with fallback chain, Intl
                                       locale config, nl/en JSON files
```

Rules enforced by tests and module boundaries:

- The domain engines never import UI components or translation strings.
- The optimization engine never contains country-specific rules; it consumes
  only a normalized `DayContext`.
- Country modules implement `src/countries/country-interface.js` and are
  validated against the shared holiday schema. Unsupported countries throw
  instead of returning invented data.

## Date handling

- Domain dates are ISO date-only strings (`YYYY-MM-DD`).
- All arithmetic runs on UTC milliseconds (`src/engine/date-utils.js`), so
  timezone and daylight-saving transitions cannot shift a calculation. This
  is covered by deterministic DST tests.
- No locale-dependent date parsing exists anywhere; localization happens only
  at the presentation edge via `Intl.DateTimeFormat` / `Intl.NumberFormat`.

## Language and country are independent

- The Intl locale follows the **interface language** (`nl` → `nl-NL`,
  `en` → `en-GB`); holiday rules follow the selected **country**.
- The translator falls back current language → fallback language (`en`) →
  the key itself, so missing translations can never render `undefined`.
- A static test extracts every literal `t('...')` key from `src/` and asserts
  its presence in both `nl.json` and `en.json`; another test asserts key-set
  equality between the two files.

## Working-day model

Status precedence (highest first):

```text
BOOKED_LEAVE > RECOMMENDED_LEAVE > CUSTOM_NON_WORKING_DAY >
NON_WORKING_HOLIDAY > PUBLIC_HOLIDAY > WEEKEND > WORKING_DAY
```

- Leave is consumed only on **scheduled working days**. A public holiday on a
  weekend never counts as an extra weekday off.
- `leaveRequired = max(0, leaveBase - bookedPortion)` with `leaveBase` 0 or 1,
  so a day is never charged twice when a booking overlaps a holiday.
- Bookings support full days and half days (0.5). Overlapping bookings merge:
  identical half days stay half, complementary morning + afternoon combine
  into a full day.
- An official public holiday is **not** automatically a day off. Every holiday
  has a configurable `isNonWorking` status (per-holiday overrides, Liberation
  Day yearly policy, regional toggles). Defaults are planning assumptions,
  not legal advice.

## Optimization algorithms

- **Strategy A — maximum consecutive days off.** Prefix sums of
  `leaveRequired` plus a two-pointer scan find, for every start date, the
  maximal feasible end date within the leave budget: O(n) for the whole year.
  Dominated candidates are filtered for a clean alternative list.
- **Strategy B — maximum efficiency.** `efficiency = daysOff / leaveDays`.
  All budgets up to a bounded cap (14 days, half-day steps) are scanned so
  low-cost high-ratio periods surface. Zero-leave periods are computed with a
  separate zero-budget scan and returned separately; efficiency is never
  infinite.
- **Strategy C — balanced annual plan.** Weighted interval scheduling with
  dynamic programming, extended with a leave-budget dimension (half-day
  units) and a 4-quarter bitmask. The BALANCED priority awards a bonus for
  each newly covered quarter. Selected periods are pairwise disjoint, which
  guarantees no leave day is counted twice. Bounded search: at most 50 leave
  days in the DP table and 30 candidates per leave-cost level.
- **Mode 1 calculator (desired days off).** For each start date the cheapest
  period of at least X days is found (leave cost is non-decreasing in the end
  date) and then extended through free days at no extra cost.
- **Ranking** is deterministic and explainable: every recommendation carries
  its full breakdown (days, leave, weekends, holiday names, efficiency).

## Storage and data management

- Versioned LocalStorage document (`holiday-optimizer:data`, version 1) with
  explicit migration paths and semantic validation on load and import.
- Corrupted or invalid data is never silently deleted: the raw value is
  preserved under `holiday-optimizer:corrupted-backup` and the app starts
  with defaults plus a warning.
- JSON backup/restore is validated before application state changes; CSV and
  iCalendar exports are pure string builders (RFC 5545 all-day events with
  exclusive `DTEND`).

## Frontend architecture

- Hash router with five routes; components render HTML strings and register
  `data-action` / `data-form` / `data-change` handlers, dispatched through a
  single delegated event listener in `main.js`.
- A tiny observable store holds application state; pure action creators
  produce new state objects, and the store persists them on every change.
- Ephemeral UI state (calendar selection, calculator inputs, active tabs)
  lives outside the persisted state in `ctx.ui`.
- All user-provided text is HTML-escaped before rendering.

## Testing strategy

Vitest with deterministic, hand-verified scenarios (e.g. Christmas 2025:
4 zero-leave days, 5 days for 1 leave day, 6 days for 2 leave days). Beyond
unit tests: storage corruption/migration tests, CSV/ICS export tests,
planning-service idempotency tests, static translation-key tests, module
link smoke tests and UI interaction tests that invoke component actions
directly without a DOM.
