# Beperkingen en roadmap

## Bekende beperkingen

- Geïmplementeerde landen: **NL, BE, DE, FR, GB, ES en AT** (DE incl. Bundesländer, FR incl. Elzas-Lotharingen, GB per natie incl. substitute-dagen, ES met wettelijke gemeenschappen-dagen, AT met 13 landelijke feestdagen; jaarafhankelijke ES-regio- en gemeentefeesten zijn custom). Niet-ondersteunde landen geven een error in plaats van verzonnen feestdagen.
- Beschikbare interfacetalen: **nl, en, fr, de en es** (volledig vertaald; key-completeness en placeholders worden voor alle vijf talen getest).
- De jaarplannings-DP ondersteunt budgetten tot 50 verlofdagen en een begrensd aantal kandidaten per kosten-niveau (bounded search).
- Halve dagen worden ondersteund als data-type en in de calculatie (0,5 dag); de UI boekt vooral hele dagen met complementaire aanvulling.
- Geen service worker: “offline” geldt na de initiële load van de app.
- De kalender toont één kalenderjaar tegelijk; jaaroverstijgende periodes worden in calculator en aanbevelingen wel correct berekend.

## Toekomstige mogelijkheden (issues)

- **Landen**: BE (#7), DE (#8), FR (#10), GB (#9), ES (#34) en AT (#11) zijn geïmplementeerd. Resterende land-issues: #12 t/m #33 en #35 t/m #37 (overige EER-landen plus Zwitserland) met onderzocht startpunt.
- **Werkuren en uurbasis-verlof**, employer-specifieke vrije dagen en halve-dagboekingen in de UI (#4).
- **Service worker / installeerbare PWA** voor volledig offline gebruik (#5).
- **Meer-jaarkplanning en plannen delen** via export/import (#6).
- **Europese accessibility-eisen** (EAA / EN 301 549 / WCAG 2.2 AA) (#39).

Elke feature wordt via een eigen branch en PR opgepakt; PRs worden gemerged zodra de tests groen zijn.
