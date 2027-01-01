# Implementatiephases

De app is gebouwd volgens een negen-fasen workflow; elke fase is geverifieerd voordat de volgende startte.

1. **Repository-inspectie** — lege repo (alleen README), blank slate; Node 22 + npm geverifieerd, Vitest als enige dev-dependency.
2. **Architectuurdesign** — lagen en contracten gedefinieerd: ISO-datums, `DayContext`, holiday-schema, country-interface, versioned storage, statusprecedentie.
3. **Core calculation engine** — datum-utilities, paasberekening, NL-feestdagen, holiday-resolutie, working-day engine, vacation calculator, optimalisatie (A/B/C), ranking.
4. **Automatische tests van calculaties** — handmatig geverifieerde scenario's; gevonden en gefixt: zero-leave scan apart, maandfiltering vóór dominantie, complementaire halve-dag-samenvoeging.
5. **Frontend** — Nederlandstalige navigatie en vijf pagina's, design system met themes en accessible controls.
6. **Integratie** — UI gekoppeld via planning-service, observable store, LocalStorage, gevalideerde import/export, taal/land-onafhankelijkheid.
7. **Visuele verfijning** — responsive layouts, light/dark/system, loading/empty/error states, focusindicators, reduced-motion.
8. **Deployment** — workflow test → build → GitHub Pages, relatieve paden voor subpaden, artifact zonder node_modules/tests.
9. **Eindvalidatie** — volledige suite groen, vertaalsleutel-completeness, module- en render-smoketests.

## Levering

- Applicatie: PR #1 (gemerged).
- Contributie-werkwijze en PR-template: PR #2 (gemerged).
- België country-module: PR #38 (gemerged, sluit issue #7).
- Accessibility quick wins: PR #40 (gemerged).
- GitHub Pages activatie: **Settings → Pages → Source: GitHub Actions**.
