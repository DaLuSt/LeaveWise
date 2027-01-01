# Beperkingen en roadmap

## Bekende beperkingen

- Geïmplementeerde landen: **NL, BE, DE, FR, GB, ES, AT, BG, HR, CY, CZ, DK, EE, FI, GR, HU, IE, IS, IT, LV, LT, LU, MT, NO, PL, PT, RO, SK en SI** (HR met 14 vrije dagen, CY met 16 dagen volgens het orthodoxe paasalgoritme, CZ met 13 vrije dagen en CZK, DK met 10 helligdage en DKK, EE met 12 vrije dagen, FI met 13 officiële feestdagen, GR met 13 dagen volgens het orthodoxe paasalgoritme, HU met 13 feestdagen en HUF, IE met 10 feestdagen, IS met 16 officiële data waarvan 24 en 31 december halve dagen zijn, IT met 12 nationale feestdagen vanaf 2026, LV met 15 terugkerende officiële data plus een variabel festival, LT met 16 dagen vanaf 2020, LU met 11 dagen vanaf 2019, MT met 14 dagen, NO met 12 dagen (NOK), PL met 14 dagen vanaf 2025 (PLN) en PT met 13 nationale feestdagen, regionale dagen voor de Azoren en Madeira plus 308 optionele gemeentefeesten (de municipale dataset is niet volledig individueel geverifieerd), RO met 17 feestdagen volgens het orthodoxe paasalgoritme en RON, SK met 16 officiële data en jaar-specifieke vrije-dagregels (inclusief de tijdelijke werkdagen in 2026), SI met 23 officiële data waarvan 15 vrije dagen en EUR; DE incl. Bundesländer, FR incl. Elzas-Lotharingen, GB per natie incl. substitute-dagen, ES met wettelijke gemeenschappen-dagen, AT met 13 landelijke feestdagen plus 6 optionele Landesfeiertage (schoolvrij/overheid, geen wettelijk verlof), BE met 4 gemeinschapsdagen (alleen overheid/scholen), BG met 12 feestdagen volgens het orthodoxe paasalgoritme; jaarafhankelijke ES-regio- en gemeentefeesten zijn custom). Niet-ondersteunde landen geven een error in plaats van verzonnen feestdagen.
- Beschikbare interfacetalen: **nl, en, fr, de en es** (volledig vertaald; key-completeness en placeholders worden voor alle vijf talen getest).
- De jaarplannings-DP ondersteunt budgetten tot 100 verlofdagen met een begrensde kandidatenset (bounded search); de kwartierenbonus bij BALANCED geldt alleen voor planning binnen één kalenderjaar.
- Halve-dag- en uurbasis-verlof zijn geïmplementeerd (#4): snelle ochtend/middag-knoppen in de kalender, optionele uren in het boekingsformulier en werkuren per werkdag in de instellingen (default 8). Uurbasis-verlof geldt per dag (één datum); multi-daagse ranges gebruiken het full/half-day model. Employer-vrije dagen zijn configureerbaar in de instellingen (categorie EMPLOYER).
- Offline werkt na het eerste bezoek via de service worker (`sw.js`, network-first met cache-fallback); installeren als PWA vereist HTTPS (GitHub Pages levert dat).
- De kalender toont één kalenderjaar tegelijk; jaaroverstijgende periodes worden in calculator, aanbevelingen en jaarplanning wel correct berekend.

## Toekomstige mogelijkheden (issues)

- **Landen**: BE (#7), DE (#8), FR (#10), GB (#9), ES (#34), AT (#11), BG (#12), HR (#13), CY (#14), CZ (#15), DK (#16), EE (#17), FI (#18), GR (#19), HU (#20), IE (#21), IS (#22), IT (#23), LV (#24), LT (#25), LU (#26), MT (#27), NO (#28), PL (#29), PT (#30), RO (#31), SK (#32) en SI (#33) zijn geïmplementeerd. Resterende land-issues: #35 t/m #37 (overige EER-landen plus Zwitserland) met onderzocht startpunt.
- **Europese accessibility-eisen** (EAA / EN 301 549 / WCAG 2.2 AA) (#39).

Elke feature wordt via een eigen branch en PR opgepakt; PRs worden gemerged zodra de tests groen zijn.
