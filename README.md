# Vakantieplanner · Holiday Optimizer

**[Website](https://DaLuSt.github.io/LeaveWise/)** · **[Wiki](https://github.com/DaLuSt/LeaveWise/wiki)** · **[Issues & roadmap](https://github.com/DaLuSt/LeaveWise/issues)**

**Haal meer uit je vakantiedagen. Plan smarter. Take more time off.**

Statische webapp om je vakantiedagen optimaal te plannen door feestdagen, weekenden, werkweek en tegoed te combineren. Interfacetalen: **Nederlands (standaard), Engels, Frans, Duits en Spaans**; taal en land zijn onafhankelijk.

Geïmplementeerde landen: **Nederland (NL), België (BE), Duitsland (DE), Frankrijk (FR), het Verenigd Koninkrijk (GB), Spanje (ES), Oostenrijk (AT), Bulgarije (BG), Kroatië (HR), Cyprus (CY), Tsjechië (CZ), Denemarken (DK), Estland (EE), Finland (FI), Griekenland (GR), Hongarije (HU), Ierland (IE), IJsland (IS), Italië (IT), Letland (LV), Litouwen (LT), Luxemburg (LU), Malta (MT), Noorwegen (NO), Polen (PL), Portugal (PT), Roemenië (RO), Slowakije (SK), Slovenië (SI), Zweden (SE), Zwitserland (CH), Liechtenstein (LI) en Turkije (TR)** — Duitsland inclusief alle 16 Bundesländer, Frankrijk inclusief Elzas-Lotharingen als regio, het VK per natie (Engeland, Wales, Schotland, Noord-Ierland) inclusief substitute-dagen, Spanje met de wettelijke dag van alle 17 autonome gemeenschappen plus Ceuta en Melilla, België ook met 4 gemeinschapsdagen (alleen overheid/scholen), Oostenrijk met 13 landelijke feestdagen plus 6 optionele regionale landsfeesten, Bulgarije met 12 landelijke feestdagen volgens het **orthodoxe** paasalgoritme, Kroatië met 14 vrije dagen, Cyprus met 16 dagen volgens het **orthodoxe** paasalgoritme, Tsjechië met 13 vrije dagen (CZK), Denemarken met 10 helligdage (DKK), Estland met 12 vrije dagen, Finland met 13 officiële feestdagen, Griekenland met 13 dagen volgens het **orthodoxe** paasalgoritme, Hongarije met 13 feestdagen (HUF), Ierland met 10 feestdagen, IJsland met 16 officiële data (24 en 31 december vanaf 13.00), Italië met 12 nationale feestdagen vanaf 2026 en Letland met 15 terugkerende officiële data plus een variabel festival, Litouwen met 16 dagen vanaf 2020, Luxemburg met 11 dagen vanaf 2019, Malta met 14 dagen, Noorwegen met 12 dagen (NOK), Polen met 14 dagen vanaf 2025 (PLN) en Portugal met 13 nationale feestdagen, regionale dagen voor de Azoren en Madeira plus 308 optionele gemeentefeesten; Roemenië met 17 feestdagen volgens het **orthodoxe** paasalgoritme (RON); Slowakije met 16 officiële data en jaar-specifieke vrije-dagregels, Slovenië met 23 officiële data waarvan 15 vrije dagen (EUR), Zweden met 13 officiële feestdagen (SEK), Zwitserland met 26 kantons (CHF), kantonsbrede feestdagen en afzonderlijk selecteerbare lokale dagen, Liechtenstein met 13 wettelijke feestdagen, 5 bankholidays en 2 cao-afhankelijke dagen (CHF), Turkije met nationale en islamitische feestdagen (TRY), inclusief halve dagen vanaf 13.00.

## Functionaliteit

- Dashboard met saldi, beste periodes en jaaroverzicht
- Interactieve jaarkalender met boekingen en filters
- Regionale feestdagen (provincie, Bundesland, gemeenschap of Portugese gemeente) selecteer je individueel via een zoekveld in de instellingen — geen regio-keuze nodig
- Vakantiecalculator (gewenste dagen of beschikbaar tegoed)
- Aanbevelingen: langste periodes, efficiëntie en jaarplanning over meerdere vakanties en kalenderjaren, met optionele maand- en periodefilters — altijd met uitleg
- Instellingen voor werkweek (incl. werkuren per dag), feestdagbeleid, werkgeversvrije dagen en databeheer (JSON-back-up, CSV/iCalendar en deelbare JSON-plannen)
- Boekingen voor een halve dag en voor uurgebonden verlof zijn direct vanuit de kalender beschikbaar
- Werkt **offline** na het eerste bezoek en is **installeerbaar als PWA**
- Vakantie-thema's: **seizoen (automatisch)**, sneeuw, strand, berg en een verrassing, naast licht, donker en systeem
- Deelbare links bewaren je **taal en land** (`?lang=…&country=…`); gebruik de deelknop in de footer om de link te kopiëren

## Toegankelijkheid

Conformance target: **WCAG 2.2 level AA** (benchmark **EN 301 549 V3.2.1**, kader European Accessibility Act). Details en auditstatus staan in de [wiki – Toegankelijkheid](https://github.com/DaLuSt/LeaveWise/wiki/Toegankelijkheid).

## Snel starten

```bash
npm ci
npm run serve   # http://localhost:8080
npm test        # geautomatiseerde tests
```

## Documentatie

Alle details staan in de **[wiki](https://github.com/DaLuSt/LeaveWise/wiki)**: architectuur, fases, feestdagen, optimalisatie, development, deployment, toegankelijkheid en roadmap. Designregels en toon staan in **[DESIGN.md](DESIGN.md)**. De bronbestanden voor de wiki staan in `wiki/` in deze repository; de wiki wordt **automatisch gesynchroniseerd** bij elke merge naar `main` via `.github/workflows/wiki-sync.yml` — je hoeft niets handmatig bij te werken.

> Disclaimer: een officiële feestdag is niet automatisch een vrije dag; de cao, arbeidsovereenkomst of het werkgeverbeleid bepaalt dit. Deze planner geeft geen juridisch advies.
