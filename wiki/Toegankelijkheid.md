# Toegankelijkheid

**Conformance target:** WCAG 2.2 level AA (superset van de wettelijke benchmark **EN 301 549 V3.2.1**, die WCAG 2.1 AA incorporeert). Kader: de European Accessibility Act (Richtlijn (EU) 2019/882) is van toepassing sinds 28 juni 2025; of die juridisch van toepassing is hangt af van hoe de dienst wordt aangeboden. Dit conformance target staat ook in de README.

## Al geïmplementeerd

- Skip-link en semantische HTML met `lang`-attribuut dat meewisselt met de taal; de skip-link zelf is gelokaliseerd (`app.skipToContent`: NL "Ga naar de inhoud" / EN "Skip to content").
- Keyboard-bedienbare kalenderdagen en knoppen, zichtbare focusindicators.
- ARIA-labels op kalenderdagen (datum + status + feestdag) en `aria-current` in navigatie.
- Live-regio's (`aria-live="polite"`) voor calculatorresultaten en periodevoorbeeld; `role="status"` voor succes/info-meldingen en `role="alert"` voor foutmeldingen.
- Formulierfouten zijn programmatisch gekoppeld: het foutveld krijgt `aria-describedby` + `aria-invalid` naar de foutmelding (calculator, kalenderboeking en instellingen; bij instellingen wordt het foutveld per invoerveld getrackt).
- Indicatoren naast kleur: symbolen (◆ ● ✓ ★ + –) plus labels, niet op kleur alleen.
- `prefers-reduced-motion` en light/dark/system-thema's.
- Simpele knoppen met `aria-pressed` in plaats van een onvolledig ARIA tabs-patroon (PR #40).

## Audit en contrastverificatie

Geautomatiseerde audit uitgevoerd; verbeterpunten zijn verholpen met regressietests:

- `tests/app/accessibility.test.js` (12 tests): foutkoppeling per formulier, meldingsrollen en skip-link-vertalingen.
- `tests/app/contrast.test.js` (54 tests): alle tekstcombinaties in light én dark theme ≥ **4.5:1**, marker/symbolen ≥ **3:1** (WCAG 2.2 AA). Laagste ratios: light **4.79:1** (primary op primary-soft), dark **4.98:1** (muted op surface-alt); markers ≥ **4.23:1** (light) en **4.89:1** (dark).

## Nog handmatig te controleren (issue #39)

- Handmatige keyboard- en screenreader-controle (bijv. NVDA/VoiceOver) in een browser; geautomatiseerde tests dekken de code, maar geen echte screenreader-ervaring.
