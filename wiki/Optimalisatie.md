# Optimalisatiemethode

## Strategie A — langste aaneengesloten periode

Voor elke startdatum wordt de periode zo ver mogelijk verlengd terwijl het benodigde verlof binnen het budget blijft. Een two-pointer scan over prefix-sommen doorzoekt het hele jaar in O(n). Gedomineerde kandidaten worden gefilterd voor een heldere alternativelijst.

## Strategie B — maximale efficiëntie

`rendement = vrije dagen / benodigde vakantiedagen`. Alle budgetten tot een begrensde cap (14 dagen, halve-dag-stappen) worden gescand. Periodes zonder verlof (pure weekend-/feestdagreeksen) worden apart teruggegeven met een aparte zero-budget scan en leveren nooit oneindige efficiëntiewaarden op.

## Strategie C — beste jaarplanning

Gewogen intervalplanning met dynamische programmering, uitgebreid met:
- een **verlofbudget** in halve-dag-eenheden (max. 100 dagen in de DP-tabel; kandidaat-scan tot een budget van 100 dagen);
- een **kwartaal-bitmask** zodat de BALANCED-prioriteit een bonus geeft per nieuw gedekt kwartaal. Dit mask geldt alleen voor jaarplanning binnen één kalenderjaar; bij meerjarige plannen wordt de DP zonder masker gedraaid en worden gedekte kwartalen uit de geselecteerde periodes geteld.

Geselecteerde periodes zijn disjunct, zodat geen verlofdag dubbel wordt geteld. Prioriteiten: totaal vrije dagen, aantal periodes, efficiëntie of gebalanceerd. Begrensde zoekruimte: de kandidatenset is begrensd op circa 1000 kandidaten (per verlofkosten-niveau wordt de cap automatisch verlaagd bij veel kosten-niveaus). De UI (Aanbevelingen → Beste jaarplanning) heeft start-/eindjaar-selectors voor plannen over meerdere kalenderjaren.

## Jaarplanning met voorkeursmaanden en -perioden (#84)

De jaarplanning verdeelt het resterende vakantietegoed over meerdere disjuncte periodes. Optionele filters beperken de kandidaten tot periodes die ten minste één geselecteerde maand of eigen datumperiode overlappen. Zonder selectie wordt het hele jaar gebruikt. De voorkeuren worden in de optimalisatie-instellingen opgeslagen en gevalideerd. Schoolvakanties, de Bouwvak en andere persoonlijke periodes zijn gebruikersinvoer; er worden geen land-specifieke vakantiadata verzonnen.

## Calculator modus 1 — gewenste vrije dagen

Voor elke startdatum wordt de goedkoopste periode van minimaal X dagen gevonden (verlofkost is niet-dalend in de einddatum) en daarna door vrije dagen verlengd tegen geen extra kost.

## Rangschikking

Deterministisch: langste vakantie, minste verlof, hoogste efficiëntie of vroegste periode — altijd met een duidelijke breakdown (dagen, verlof, weekenddagen, feestdagnamen, efficiëntie). De engine bevat geen vertaalstrings; de presentatielaag localiseert.
