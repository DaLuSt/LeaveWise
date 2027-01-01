# Implementation Phases

This document records how the application was built following the nine-phase
workflow from the product specification, and what was verified in each phase.

## PHASE 1 — Repository inspection

- Repository contained only a README and an initial commit: a blank slate.
- No existing framework, components or CI configuration to preserve.
- Node.js 22 and npm were verified; Vitest chosen as the only dev dependency.

## PHASE 2 — Architecture design

- Layered architecture defined: presentation, application, services, domain,
  country configuration and i18n (see `docs/architecture.md`).
- Key contracts defined up front: ISO date-only strings, normalized
  `DayContext`, shared holiday schema, country interface, versioned storage
  shape, status precedence model and candidate/recommendation shapes.

## PHASE 3 — Core calculation engine

- Implemented: date utilities, Easter calculator, Dutch holiday module,
  holiday resolution, working-day engine, vacation calculator, optimization
  engine (strategies A and B), portfolio optimizer (strategy C) and ranking.
- Country registry and NL module completed in the same phase, including
  King's Day Sunday adjustment, Liberation Day policies, Good Friday
  configuration and regional Carnival.

## PHASE 4 — Automated testing of calculations

- Unit tests written for every calculation module with hand-verified expected
  outcomes (e.g. Easter dates 2024–2038, Koningsdag 2025 on 26 April,
  Christmas 2025 leave scenarios, synthetic two-week optimization scenarios).
- Calculation errors found and fixed during this phase:
  - Zero-leave periods are now scanned separately with a zero budget instead
    of being derived from paid candidates.
  - Month filtering happens before dominance filtering so filtered result
    lists stay complete.
  - Complementary half-day bookings (morning + afternoon) merge into a full
    day instead of being deduplicated.
- Result: all engine, country and storage tests green before the UI started.

## PHASE 5 — Frontend

- Dutch navigation and five pages implemented: dashboard, interactive yearly
  calendar, two-mode vacation calculator, recommendation center (three
  views) and full settings.
- Design system with tokens, light/dark/system themes, responsive breakpoints
  and accessible controls (keyboard, ARIA labels, non-color indicators).

## PHASE 6 — Integration

- UI connected to the engine through the planning-service facade.
- Observable store + pure actions, versioned LocalStorage persistence,
  validated JSON import/export, CSV and iCalendar export, dynamic
  recalculation and independent language/country settings.

## PHASE 7 — Visual refinement

- Responsive layouts for desktop, tablet and mobile; light and dark themes
  including `prefers-color-scheme` support for the system theme.
- Loading, empty (onboarding) and error states; visible focus indicators;
  `prefers-reduced-motion` support.
- Render smoke tests assert that every page produces HTML without
  `undefined` or `[object Object]` output.

## PHASE 8 — Deployment

- `.github/workflows/deploy.yml`: install → test → build static artifact →
  GitHub Pages deploy, only after successful tests.
- Relative asset paths (`./src/...`, `./public/...`) so the app works on
  repository subpaths (`https://user.github.io/repository/`).
- Deploy artifact contains only `index.html`, `src/` and `public/`.
- Local static server (`scripts/serve.js`) smoke-tested: all assets serve
  with correct MIME types.

## PHASE 9 — Final validation

- Full test suite: **148 tests passing across 15 test files**, covering
  engine, countries, i18n, services, module linkage and UI interactions.
- Static translation-key completeness checks pass for `nl.json` and `en.json`.
- Known limitations and next priorities are documented in the README.

## Delivery

- Branch: `vibe/holiday-optimizer-6b5d9f`
- Draft pull request: #1 (see repository)
- GitHub Pages activation happens after merge via **Settings → Pages →
  Source: GitHub Actions**.
