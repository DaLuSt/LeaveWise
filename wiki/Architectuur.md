# Architectuur

Modulaire ES-modules met strikte scheiding van verantwoordelijkheden. De domein- en optimalisatie-engines zijn onafhankelijk van UI-componenten, vertalingen en land-specifieke regels.

```text
Presentation   src/components/*   Dashboard, kalender, calculator, aanbevelingen, instellingen
Application    src/app/*, main.js Initialisatie, hash-router, observable store + actions
Services       src/services/*     Planning-facade, versioned storage, export (CSV/ICS), import, deelbare JSON-plannen
Domain         src/engine/*       Datum, Pasen, feestdagen, werkdagen, calculator, optimalisatie
Country        src/countries/*    Registry, country-interface, holiday-schema, NL- en BE-modules
i18n           src/i18n/*         Translator met fallback, Intl locale-config, nl/en JSON
```

## Belangrijke ontwerpkeuzes

- **Datum-only strings (`YYYY-MM-DD`) met UTC-rekenkunde** voorkomen timezone- en DST-fouten; geen locale-afhankelijke datumparsing.
- **Genormaliseerde context**: engines consumeren alleen een `DayContext` (werkdagen, feestdagen per datum, aangepaste vrije dagen, boekingen). Land-specifieke regels leven uitsluitend in `src/countries/`.
- **Precedentiemodel**: `BOOKED_LEAVE > RECOMMENDED_LEAVE > CUSTOM_NON_WORKING_DAY > NON_WORKING_HOLIDAY > PUBLIC_HOLIDAY > WEEKEND > WORKING_DAY`. Verlof wordt alleen verbruikt op geplande werkdagen; een feestdag in het weekend telt nooit dubbel.
- **Taal ≠ land**: de Intl-locale volgt de interfacetaal; feestregels volgen het land.
- **Versioned storage** met migraties en raw-back-up bij beschadigde data (niets wordt stilletjes verwijderd).
- **Country registry**: alleen geïmplementeerde landen (NL, BE) zijn beschikbaar; andere landen gooien een error in plaats van verzonnen data.

## Frontend

Hash-router met vijf routes; componenten renderen HTML-strings en registreren `data-action` / `data-form` / `data-change` handlers via één gedelegeerde listener in `main.js`. Een kleine observable store houdt de state bij; pure actions produceren nieuwe state-objecten. Efemere UI-state (selecties, tabs) staat in `ctx.ui`. Alle gebruikerstekst wordt HTML-escaped.

## Testing

Vitest met deterministische, handmatig geverifieerde scenario's, plus storage-/exporttests, planning-idempotentie, statische vertaalsleutelcontroles, module-smoketests en UI-interactietests zonder DOM.
