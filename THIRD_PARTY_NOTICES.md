# Third-party notices

## Portuguese municipal holiday data

The municipal rules and names in `src/countries/pt/municipalities.js` are derived from [edubar22/feriados-pt](https://github.com/edubar22/feriados-pt), specifically `data/municipios.json`.

- Upstream data license: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Upstream attribution: the dataset states that it is derived from the Portuguese Wikipedia article *Feriados em Portugal*, municipal infoboxes and, in some cases, municipal websites.
- Changes: the JSON rules were converted to JavaScript data and normalized for the LeaveWise country interface. Names, dates and verification notes were retained.
- The derived municipal data remains available under CC BY-SA 4.0. The application code remains under the repository's MIT license.
- Not every municipal rule has been individually verified against an official municipal source. The upstream `Povoação` verification note is retained in the data. Confirm important planning decisions with the municipality, CAO or employer.

National and autonomous-region rules use the official sources documented in `wiki/Feestdagen.md`.
