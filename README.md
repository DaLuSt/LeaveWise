# Vakantieplanner · Holiday Optimizer

**Haal meer uit je vakantiedagen. Plan smarter. Take more time off.**

Vakantieplanner (Holiday Optimizer) is een statische webapplicatie die je helpt je jaarlijkse vakantiedagen optimaal in te plannen. De app combineert officiële feestdagen, weekenden, je werkweek, je vakantietegoed en al geboekte vakanties om de beste vrije periodes te berekenen en rangschikken.

- 🇳🇱 Volledig Nederlandstalige interface (standaard), met Engelstalige vertaalstructuur.
- 🌍 Internationaal uitbreidbaar: taal en land zijn onafhankelijke instellingen.
- 🧮 Transparante optimalisatie: elke aanbeveling legt uit hoe de berekening tot stand komt.
- 💾 Lokale opslag in de browser (LocalStorage), met JSON-back-up plus CSV- en iCalendar-export.
- ✅ Geautomatiseerd getest met Vitest en gedeployed via GitHub Actions naar GitHub Pages.
- 🔧 Geen backend, database, authenticatie, API-keys of externe runtime-services.

> **Disclaimers**
> Een officiële feestdag is niet automatisch een vrije dag: de cao, arbeidsovereenkomst of het werkgeverbeleid bepaalt of je vrij bent. Deze planner geeft geen juridisch advies. Alle standaardinstellingen voor feestdagen zijn planassumpties die je zelf kunt aanpassen.

## Functionaliteit

- **Dashboard** met tegoedsaldi, beste vakantieperiode, jaaroverzicht per maand, vakantiërendement en aanstaande kansen — allemaal berekend uit je echte gegevens.
- **Interactieve kalender** met jaaroverzicht, weeknummers, feestdaglabels, boekingen, aanbevelingen, aangepaste vrije dagen, filters en een legenda die niet op kleur alleen leunt.
- **Vakantiecalculator** met twee modi:
  1. *Gewenste vrije dagen*: hoeveel vakantiedagen heb ik nodig om X dagen achter elkaar vrij te zijn?
  2. *Beschikbaar tegoed*: met X vakantiedagen, hoeveel dagen kan ik maximaal achter elkaar vrij zijn?
- **Aanbevelingen** in drie views: langste periodes, meest efficiënte inzet en de beste jaarplanning — elk met volledige uitleg, vergelijken, afwijzen en toevoegen aan de kalender zonder bestaande boekingen te overschrijven.
- **Instellingen** voor taal, land, regio, jaar, thema, vakantietegoed, werkweek (ook parttime), feestdagbeleid (inclusief Bevrijdingsdag en Goede Vrijdag), regionale vieringen, eigen feestdagen en aangepaste vrije dagen.
- **Databeheer**: JSON-back-up (export/import met validatie en migraties), CSV-export en iCalendar-export met keuze per categorie.
- **Light/dark/system-thema**, responsive layout en accessible bediening (keyboard, ARIA, semantische HTML).

## Architectuur

Modulaire ES-modules met strikte scheiding van verantwoordelijkheden. De domein- en optimalisatie-engines zijn onafhankelijk van UI-componenten, vertalingen en land-specifieke regels.

```text
index.html                    Applicatieshell (relatieve paden, GitHub-Pages-proof)
public/                       favicon en web app manifest
src/
  main.js                     Entry point: initialisatie, router, event-delegatie
  app/                        Initialisatie, hash-router, state store + actions, config
  i18n/                       Translator (fallback-keten), locale-config, nl/en JSON
  countries/                  Registry + country interface + gedeelde holiday-schema
    nl/                       NL-configuratie, feestdagen, regels, regio's
  engine/                     Domein- en calculatielaag (country-agnostisch)
    date-utils.js             ISO datum-only utilities (UTC, geen timezone-fouten)
    easter-calculator.js      Anonieme Gregoriaanse paasberekening
    holiday-engine.js         Resolutie van feestdagen, overrides en policies
    working-day-engine.js     Dagstatussen, precedentie, verlofberekening
    vacation-calculator.js    Modus 1 en 2
    optimization-engine.js    Strategie A (langste periode) en B (rendement)
    portfolio-optimizer.js    Strategie C (jaarplanning, dynamische programmering)
    ranking-engine.js         Rangschikking en uitleg-data
  components/                 Dashboard, kalender, calculator, aanbevelingen, instellingen
  services/                   Storage (versioned), planning, export (CSV/ICS), import
  styles/                     Design tokens, themes en responsive layout
tests/                        Vitest-suite (engine, countries, i18n, services, modules)
.github/workflows/deploy.yml  Testen + deploy naar GitHub Pages
```

### Belangrijke ontwerpkeuzes

- **Datum-only strings (`YYYY-MM-DD`) met UTC-rekenkunde** voorkomen timezone- en DST-fouten; er wordt geen locale-afhankelijke datumparsing gebruikt.
- **Genormaliseerde context**: engines consumeren alleen een `DayContext` (werkdagen, feestdagen per datum, aangepaste vrije dagen, boekingen). Land-specifieke regels leven uitsluitend in `src/countries/`.
- **Precedentiemodel voor dagstatussen**: `BOOKED_LEAVE > RECOMMENDED_LEAVE > CUSTOM_NON_WORKING_DAY > NON_WORKING_HOLIDAY > PUBLIC_HOLIDAY > WEEKEND > WORKING_DAY`. Verlof wordt alleen verbruikt op geplande werkdagen; een feestdag in het weekend telt nooit als extra vrije weekdag en geen dag wordt dubbel aangerekend.
- **Taal ≠ land**: de locale (datum, getal en valuta via `Intl`) volgt de interfacetaal; feestregels volgen het land.
- **Versioned storage** met migraties en een raw-back-up bij beschadigde data (niets wordt stilletjes verwijderd).

## Nederlandse feestdagen en aannames

Geïmplementeerd: Nieuwjaarsdag, Goede Vrijdag, Eerste/Tweede Paasdag, Koningsdag, Bevrijdingsdag, Hemelvaartsdag, Eerste/Tweede Pinksterdag en Eerste/Tweede Kerstdag. Mobiele feestdagen worden dynamisch berekend met een gevalideerd paasalgoritme.

- **Koningsdag**: 27 april; valt 27 april op een zondag, dan wordt het op zaterdag 26 april gevierd.
- **Goede Vrijdag** staat niet op de officiële lijst van de Rijksoverheid en is standaard een **werkdag** (veel cao's geven deze dag wel vrij). Je kunt Goede Vrijdag in de instellingen als vrije dag instellen.
- **Bevrijdingsdag (5 mei)** heeft een configureerbaar jaarbeleid: elk jaar, elke 5 jaar (lustrum, ankerjaar 2020 als standaard), alleen opgegeven jaren, of nooit.
- **Carnavalsdinsdag** is een regionale viering (Noord-Brabant/Limburg), geen officiële landelijke feestdag, en standaard uitgeschakeld.
- **Standaard vakantietegoed**: 20 dagen (wettelijk minimum bij een fulltime 5-daagse week). Vul je eigen tegoed in.

Bron: [Rijksoverheid – officiële feestdagen](https://www.rijksoverheid.nl/themas/werk/werkloos-worden/vraag-en-antwoord/arbeidsovereenkomst-en-cao/officiele-feestdagen)

## België (BE)

België heeft 10 wettelijke feestdagen (bron: [belgium.be](https://www.belgium.be/nl/over_belgie/land/belgie_in_een_notendop/feestdagen)), waaronder Paasmaandag, Hemelvaart, Pinkstermaandag, 21 juli, 15 augustus, Allerheiligen, Wapenstilstand en Kerstmis. Bijzonderheden: een vervangingsdag bij een weekendval is sector- of bedrijf-specifiek en wordt niet automatisch berekend; 15 november (Koningsfeest) geldt alleen voor federale overheidsdiensten; Goede Vrijdag is geen officiële feestdag in België.

## Optimalisatiemethode

- **Strategie A — langste aaneengesloten periode**: voor elke startdatum wordt de periode zo ver mogelijk verlengd terwijl het benodigde verlof binnen het budget blijft. Een two-pointer scan over prefix-sommen doorzoekt het hele jaar in O(n).
- **Strategie B — maximale efficiëntie**: `rendement = vrije dagen / benodigde vakantiedagen`. Alle budgetten tot een begrensde cap worden gescand (ook halve dagen). Periodes zonder verlof (pure weekend- en feestdagreeksen) worden apart teruggegeven en leveren nooit oneindige efficiëntiewaarden op.
- **Strategie C — beste jaarplanning**: gewogen intervalplanning met dynamische programmering, uitgebreid met een verlofbudget (halve-dag-eenheden) en een kwartaal-bitmask voor gebalanceerde spreiding. Geselecteerde periodes zijn disjunct, zodat geen verlofdag dubbel wordt geteld. Prioriteiten: totaal vrije dagen, aantal periodes, efficiëntie of gebalanceerd.
- **Rangschikking**: langste vakantie, minste verlof, hoogste efficiëntie of vroegste periode — altijd met een duidelijke uitleg.

## Toegankelijkheid

De site mikken op **WCAG 2.2 level AA** (superset van de wettelijke benchmark **EN 301 549**, die WCAG 2.1 AA incorporeert; zie issue #39 over de European Accessibility Act). Maatregelen: skip-link, semantische HTML, keyboard-bedienbare kalender, ARIA-labels en live-regio's voor dynamische resultaten, zichtbare focusindicators, indicatoren naast kleur (symbolen + labels), `prefers-reduced-motion` en light/dark-contrasten. Een volledige audit (geautomatiseerd + screenreader) staat gepland in issue #39.

## Documentatie

- [Architectuur en technische ontwerpkeuzes](docs/architecture.md)
- [Implementatiephases 1–9 en verificatie](docs/implementation-phases.md)

## Lokale ontwikkeling

Vereisten: Node.js 20+ en npm.

```bash
npm ci          # dependencies installeren (alleen Vitest voor tests)
npm run serve   # statische server op http://localhost:8080
```

Open http://localhost:8080 in je browser. De app laadt vertalingen en configuratie lokaal; alle berekeningen werken offline na de initiële load.

## Tests

```bash
npm test          # volledige Vitest-suite (eenmalige run)
npm run test:watch
```

De suite dekt datum-utilities (inclusief schrikkeljaren en DST), paasberekening, Nederlandse feestdagen en policies, working-day statussen en precedentie, de vacation calculator (beide modi), alle drie optimalisatiestrategieën, portfolio-combinatie en compatibiliteit, storage (save/load/reset/migratie/corruptie/import), export (CSV/ICS), i18n (fallback, volledigheid, taal/land-onafhankelijkheid) en module- en render-smoketests. Letterlijke vertaalsleutels in de broncode worden statisch gecontroleerd op aanwezigheid in zowel `nl.json` als `en.json`.

## GitHub Pages deployment

1. Push naar `main`. De workflow `.github/workflows/deploy.yml` installeert dependencies, draait de tests en deployt pas bij succes.
2. Ga in de repository naar **Settings → Pages**.
3. Kies onder **Build and deployment → Source** de optie **GitHub Actions**.
4. De site is daarna beschikbaar op `https://<username>.github.io/<repository>/`.

Alle asset-paden zijn relatief (`./src/...`, `./public/...`), zodat de app ook correct werkt op een repository-subpad. De deploy-build kopieert alleen `index.html`, `src/` en `public/` naar het artifact (geen `node_modules` of tests).

## Opslag en back-up

Data wordt versie 1 opgeslagen in LocalStorage onder `holiday-optimizer:data`. Bij beschadigde of ongeldige data wordt een raw-back-up bewaard onder `holiday-optimizer:corrupted-backup` en start de app met defaults. Gebruik **Instellingen → Gegevensbeheer** voor een JSON-back-up, import met validatie, CSV- of iCalendar-export, of een bevestigde reset.

## Bekende beperkingen

- Nederland (NL) en België (BE) zijn geïmplementeerd; niet-ondersteunde landen geven een error in plaats van verzonnen feestdagen te retourneren. Alleen de talen `nl` en `en` zijn beschikbaar.
- De jaarplannings-DP ondersteunt budgetten tot 50 verlofdagen en een begrensd aantal kandidaten per verlofkosten-niveau (bounded search).
- Halve dagen worden ondersteund als data-type en in de calculatie (0,5 dag); de UI boekt vooral hele dagen, met complementaire aanvulling van halve dagen.
- Er is geen service worker: "offline" geldt na de initiële load van de app zelf.
- De kalender toont één kalenderjaar tegelijk; jaaroverstijgende periodes worden in de calculator en aanbevelingen wel correct berekend.

## Toekomstige mogelijkheden

- Extra landen (BE, DE, GB, FR) via de country interface en اضافelijke vertalingen.
- Werkuren en verlof op uurbasis, employer-specifieke vrije dagen en halve-dagboekingen direct in de kalender-UI.
- Service worker voor volledig offline gebruik en een installeerbare PWA.
- Meer-jaarkplanning en het delen van plannen via export/import.
