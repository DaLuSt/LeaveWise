# Contributie

## Werkwijze: elke feature via een eigen pull request

- **Elke nieuwe feature of toevoeging krijgt een eigen branch en een eigen nieuwe pull request.** Geen losse features bundelen en nooit direct naar `main` pushen.
- Branch-naamgeving: `vibe/<korte-naam>-<suffix>`, vanaf de actuele `main` tenzij anders afgesproken.
- Houd elke PR klein en gefocust: één feature, fix of toevoeging per PR.
- Open PR's als **draft** totdat ze klaar zijn voor review.
- Bestaande PR's en branches van anderen niet wijzigen zonder overleg.
- **PR's worden gemerged zodra de tests groen zijn** (lokale testrun als bewijs).

## Vereisten vóór een PR

- `npm test` moet slagen; de GitHub Actions-workflow draait dezelfde tests bij pushes naar `main`.
- Nieuwe calculatie- of optimalisatielogica krijgt deterministische unit tests.
- Nieuwe interface-tekst via vertaalsleutels in álle vijf vertaalbestanden (`nl.json`, `en.json`, `fr.json`, `de.json`, `es.json`); de key-completeness- en placeholder-tests controleren dit automatisch.

## Pull request beschrijving

Gebruik `.github/PULL_REQUEST_TEMPLATE.md`: **Summary**, **Verification**, **Deployment** (indien van toepassing). Sluit issues met `Closes #<nummer>`.

## Wiki

De gedetailleerde documentatie staat in deze wiki. De README in de repository is bewust beknopt en verwijst naar deze wiki.
