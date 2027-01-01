# Beperkingen en roadmap

## Bekende beperkingen

- Geïmplementeerde landen: **NL en BE**. Niet-ondersteunde landen geven een error in plaats van verzonnen feestdagen.
- Beschikbare talen: `nl` en `en`.
- De jaarplannings-DP ondersteunt budgetten tot 50 verlofdagen en een begrensd aantal kandidaten per kosten-niveau (bounded search).
- Halve dagen worden ondersteund als data-type en in de calculatie (0,5 dag); de UI boekt vooral hele dagen met complementaire aanvulling.
- Geen service worker: “offline” geldt na de initiële load van de app.
- De kalender toont één kalenderjaar tegelijk; jaaroverstijgende periodes worden in calculator en aanbevelingen wel correct berekend.

## Toekomstige mogelijkheden (issues)

- **Landen**: issues voor alle EER-landen plus Zwitserland (#8 t/m #37) met onderzocht startpunt; BE is al geïmplementeerd (#7).
- **Werkuren en uurbasis-verlof**, employer-specifieke vrije dagen en halve-dagboekingen in de UI (#4).
- **Service worker / installeerbare PWA** voor volledig offline gebruik (#5).
- **Meer-jaarkplanning en plannen delen** via export/import (#6).
- **Europese accessibility-eisen** (EAA / EN 301 549 / WCAG 2.2 AA) (#39).

Elke feature wordt via een eigen branch en PR opgepakt; PRs worden gemerged zodra de tests groen zijn.
