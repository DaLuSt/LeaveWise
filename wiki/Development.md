# Development, tests, opslag en export

## Lokale ontwikkeling

Vereisten: Node.js 20+ en npm.

```bash
npm ci          # dependencies installeren (alleen Vitest)
npm run serve   # statische server op http://localhost:8080 (PORT-env overschrijft)
npm test        # volledige Vitest-suite
npm run test:watch
```

Alle calculations werken offline na de initiële load; er is geen backend, database, authenticatie of API-key.

## Tests

De suite dekt datum-utilities (schrikkeljaren, DST), paasberekening, NL/BE-feestdagen en policies, working-day statussen en precedentie, vacation calculator (beide modi), alle drie optimalisatiestrategieën, portfolio-combinatie, storage (save/load/reset/migratie/corruptie/import), export (CSV/ICS), i18n (fallback, volledigheid, taal/land-onafhankelijkheid) en module-/render-/interactietests. Letterlijke vertaalsleutels in de bron worden statisch gecontroleerd op aanwezigheid in álle vijf vertaalbestanden (`nl`, `en`, `fr`, `de`, `es`), inclusief identieke keysets en `{param}`-placeholders.

## Opslag en back-up

Data wordt versie 1 opgeslagen in LocalStorage onder `holiday-optimizer:data`. Bij beschadigde of ongeldige data wordt een raw-back-up bewaard onder `holiday-optimizer:corrupted-backup` en start de app met defaults. Gebruik **Instellingen → Gegevensbeheer** voor JSON-back-up, gevalideerde import, CSV- of iCalendar-export, het exporteren/importeren van een **deelplan**, of een bevestigde reset.

## Deelbare links

De interface-taal en het land kunnen met de site-link mee (`?lang=…&country=…`). Bij het openen worden ondersteunde waarden eenmalig toegepast en opgeslagen zoals andere instellingen; taal en land blijven onafhankelijk. Bij het wijzigen in de instellingen synchroniseert de adresbalk mee (`src/app/link-preferences.js`), en de **Deel deze site**-knop in de footer kopieert een link mét deze parameters naar het klembord.

## Thema's

Naast Licht, Donker en Systeem zijn er vier vakantie-thema's (`src/app/theme-palettes.js`): **Sneeuw**, **Strand**, **Berg** en **Verrassing** (willekeurig gekozen uit drie handgekozen palettes: zonsondergang, tropen en lavendel-dusk). **Seizoen** is het standaardthema voor nieuwe states en wisselt automatisch: winter = sneeuw, lente = licht, zomer = strand en herfst = berg. Bestaande opgeslagen thema-keuzes worden niet overschreven; kies zelf Seizoen als je die automatische mapping wilt gebruiken. De seizoenbepalingen gebruiken de ISO-kalenderdatum en worden bij initialisatie en renderen toegepast. Een palette overschrijft een subset van de design tokens; het overige erft het lichte thema. Alle palettes worden op WCAG 2.2 AA contrast getest (`tests/app/contrast.test.js`), en de willekeurige palette wordt gememoïseerd zodat re-renders niet flikkeren.

## Export

- **JSON**: volledige back-up met validatie en migraties bij import.
- **CSV**: boekingen plus totaal-verlofsomregel, met escaping van komma's en aanhalingstekens.
- **iCalendar (ICS)**: all-day events volgens RFC 5545 met exclusieve `DTEND`; categories (boekingen/feestdagen/aangepaste dagen) zijn apart aan/uit te zetten.
- **Deelplan (JSON)**: draagbaar plan met boekingen plus planningscontext (land, regio, werkdagen, werkuren). Import valideert het bestand, vraagt om bevestiging en merge zonder bestaande boekingen of instellingen te overschrijven; overlappende boekingen worden overgeslagen en gerapporteerd. Implementatie: `src/services/plan-share-service.js`.
