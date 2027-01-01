# Contributie aan Vakantieplanner / Holiday Optimizer

## Werkwijze: elke feature via een eigen pull request

- **Elke nieuwe feature of toevoeging krijgt een eigen branch en een eigen nieuwe pull request.** Bundel geen losse features in één PR en push nooit direct naar `main`.
- Branch-naamgeving: `vibe/<korte-naam>-<suffix>` (bijvoorbeeld `vibe/nieuwe-feature-6b5d9f`), altijd vanaf de actuele `main` tenzij expliciet anders afgesproken.
- Houd elke PR klein en gefocust: één feature, fix of toevoeging per PR, zodat review en CI overzichtelijk blijven.
- Open PR's als **draft** totdat ze klaar zijn voor review; zet ze pas op "ready for review" als alles werkt.
- Bestaande PR's en branches van anderen niet wijzigen, rebasen of sluiten zonder overleg.

## Vereisten vóór een PR

- Draai de testsuite lokaal: `npm test` — alle tests moeten slagen. De GitHub Actions-workflow draait dezelfde tests bij elke push naar `main` en deployt pas bij succes.
- Nieuwe calculatie- of optimalisatielogica krijgt deterministische unit tests met handmatig geverifieerde verwachte uitkomsten.
- Nieuwe interfeystekst gaat via vertaalsleutels in `src/i18n/translations/nl.json` én `en.json` (de key-completeness test controleert dit automatisch).
- Voeg waar relevant tests toe voor storage, import/export en UI-interacties.

## Pull request beschrijving

Gebruik het template in `.github/PULL_REQUEST_TEMPLATE.md`:

- **Summary**: wat is er veranderd en waarom.
- **Verification**: welke commando's/checks zijn gedraaid en met welk resultaat.
- **Deployment** (alleen bij toepasbaar): wat er na merge moet gebeuren, bijvoorbeeld GitHub Pages-activatie.

## Lokale ontwikkeling

```bash
npm ci          # dependencies installeren
npm run serve   # statische server op http://localhost:8080 (PORT env overschrijft de poort)
npm test        # volledige Vitest-suite
```

## GitHub Pages

De site wordt gegenereerd door `.github/workflows/deploy.yml` bij pushes naar `main`. Activatie gebeurt eenmalig via **Settings → Pages → Source: GitHub Actions** in de repository-instellingen.
