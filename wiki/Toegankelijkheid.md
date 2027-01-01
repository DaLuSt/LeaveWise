# Toegankelijkheid

**Conformance target:** WCAG 2.2 level AA (superset van de wettelijke benchmark **EN 301 549 V3.2.1**, die WCAG 2.1 AA incorporeert). Kader: de European Accessibility Act (Richtlijn (EU) 2019/882) is van toepassing sinds 28 juni 2025; of die juridisch van toepassing is hangt af van hoe de dienst wordt aangeboden. Volledige audit volgt in [issue #39](https://github.com/DaLuSt/LeaveWise/issues/39).

## Al geïmplementeerd

- Skip-link en semantische HTML met `lang`-attribuut dat meewisselt met de taal.
- Keyboard-bedienbare kalenderdagen en knoppen, zichtbare focusindicators.
- ARIA-labels op kalenderdagen (datum + status + feestdag) en `aria-current` in navigatie.
- Live-regio's (`aria-live="polite"`) voor calculatorresultaten en periodevoorbeeld; `role="status"`/`role="alert"` voor meldingen.
- Indicatoren naast kleur: symbolen (◆ ● ✓ ★ + –) plus labels, niet op kleur alleen.
- `prefers-reduced-motion` en light/dark/system-thema's.

## Verbeterd in PR #40

- Onvolledig ARIA tabs-patroon vervangen door simpele knoppen met `aria-pressed`.
- Live-regio's toegevoegd voor dynamische resultaten.

## Nog te doen (issue #39)

- Volledige audit (geautomatiseerd + handmatige keyboard-/screenreader-controle).
- Formulierfoutmeldingen via `aria-describedby` koppelen.
- Contrast ratios light/dark formeel verifiëren (min. 4.5:1).
