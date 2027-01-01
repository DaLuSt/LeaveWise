# Vakantieplanner design rules

Living design framework for the Vakantieplanner. Keep this file up to date when
visual choices change; it is the single source of truth for look and tone.
Inspired by “anti AI-slop” principles: recognisable tells are gradients,
“for everyone” claims, emoji as icons, identical card grids and vague copy.

## Design tokens

- Font: **Inter** (system-ui fallback). One font family, at most two weights
  for emphasis; no decorative fonts.
- Color: **one accent** (`--color-primary`, teal) for primary actions and
  highlights. Semantic colors are reserved for calendar/day statuses and
  alerts; they are data, not decoration.
- No purple-blue gradients and no decorative background imagery.
- Surfaces, borders, radii and shadows come from `src/styles/variables.css`;
  never hardcode colors in components.
- Light and dark themes must both be supported and tested for contrast.
- Vacation themes **snow**, **beach** and **mountain** plus a **random**
  vacation palette live in `src/app/theme-palettes.js`; every palette must
  pass the same contrast pairs (tests/app/contrast.test.js). The **seasonal**
  default maps winter to snow, spring to light, summer to beach and autumn to
  mountain without overriding manually selected themes.

## Layout

- Lead with the single most useful answer (e.g. the best vacation period as a
  featured card), then smaller supporting tiles. Avoid rows of identical
  cards as the main visual.
- Vary card presentation by function; do not repeat one generic grid
  everywhere.
- Real numbers with context (days off, leave cost) next to every recommendation.

## Icons and imagery

- Use simple SVG line icons (Lucide/Tabler style) or no icon at all.
- Emoji are reserved for brand accents in the sponsor buttons (GitHub
  Sponsors ♥ and Buy Me a Coffee ☕); never use emoji as general UI icons.
- Photography: real photos of the product or none. No stock imagery.

## Copy and tone

- Write for a specific person and a specific feeling; name both.
- Be concrete: “Plan je brugdagen in één oogopslag”, not generic SaaS copy.
- Never claim to fit everyone; avoid vague superlatives.
- Explain every calculation next to the result; never hide the math.
- Keep the disclaimer visible: an official holiday is not automatically a day
  off; the CAO, contract or employer policy decides.

## Accessibility

- WCAG 2.2 AA / EN 301 549 is the conformance target (issue #39 tracks the
  remaining manual keyboard/screen-reader check).
- Visible `:focus-visible` outlines on all interactive elements; full keyboard
  operation; labels and ARIA where needed; never rely on color alone.
- Test on mobile, tablet and desktop, in both themes.

## Workflow

- Fix one section at a time; reject the first draft and iterate.
- Critique and audit before shipping; check facts, contrast and mobile.
- Keep this file and the design tokens in sync when the brand evolves.
