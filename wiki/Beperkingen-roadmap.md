# Beperkingen en roadmap

## Bekende beperkingen

- Geïmplementeerde landen: **NL, BE, DE en FR** (DE incl. Bundesländer, FR incl. Elzas-Lotharingen). Niet-ondersteunde landen geven een error in plaats van verzonnen feestdagen.
- Beschikbare talen: `nl` en `en`.
- De jaarplannings-DP ondersteunt budgetten tot 50 verlofdagen en een begrensd aantal kandidaten per kosten-niveau (bounded search).
- Halve dagen worden ondersteund als data-type en in de calculatie (0,5 dag); de UI boekt vooral hele dagen met complementaire aanvulling.
- Geen service worker: “offline” geldt na de initiële load van de app.
- De kalender toont één kalenderjaar tegelijk; jaaroverstijgende periodes worden in calculator en aanbevelingen wel correct berekend.

## Toekomstige mogelijkheden (issues)

- **Landen**: BE (#7), DE (#8) en FR (#10) zijn geïmplementeerd. Resterende land-issues: #9 en #11 t/m #37 (GB en de overige EER-landen plus Zwitserland) met onderzocht startpunt.
- **Werkuren en uurbasis-verlof**, employer-specifieke vrije dagen en halve-dagboekingen in de UI (#4).
- **Service worker / installeerbare PWA** voor volledig offline gebruik (#5).
- **Meer-jaarkplanning en plannen delen** via export/import (#6).
- **Europese accessibility-eisen** (EAA / EN 301 549 / WCAG 2.2 AA) (#39).
- **Extra interfacetalen**: Frans, Duits en Spaans naast nl/en ([#43](https://github.com/DaLuSt/LeaveWise/issues/43)).

Elke feature wordt via een eigen branch en PR opgepakt; PRs worden gemerged zodra de tests groen zijn.
