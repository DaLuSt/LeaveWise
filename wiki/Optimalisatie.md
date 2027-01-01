# Optimalisatiemethode

## Strategie A — langste aaneengesloten periode

Voor elke startdatum wordt de periode zo ver mogelijk verlengd terwijl het benodigde verlof binnen het budget blijft. Een two-pointer scan over prefix-sommen doorzoekt het hele jaar in O(n). Gedomineerde kandidaten worden gefilterd voor een heldere alternativelijst.

## Strategie B — maximale efficiëntie

`rendement = vrije dagen / benodigde vakantiedagen`. Alle budgetten tot een begrensde cap (14 dagen, halve-dag-stappen) worden gescand. Periodes zonder verlof (pure weekend-/feestdagreeksen) worden apart teruggegeven met een aparte zero-budget scan en leveren nooit oneindige efficiëntiewaarden op.

## Strategie C — beste jaarplanning

Gewogen intervalplanning met dynamische programmering, uitgebreid met:
- een **verlofbudget** in halve-dag-eenheden (max. 50 dagen in de DP-tabel);
- een **kwartaal-bitmask** zodat de BALANCED-prioriteit een bonus geeft per nieuw gedekt kwartaal.

Geselecteerde periodes zijn disjunct, zodat geen verlofdag dubbel wordt geteld. Prioriteiten: totaal vrije dagen, aantal periodes, efficiëntie of gebalanceerd. Begrensde zoekruimte: max. 30 kandidaten per verlofkosten-niveau.

## Calculator modus 1 — gewenste vrije dagen

Voor elke startdatum wordt de goedkoopste periode van minimaal X dagen gevonden (verlofkost is niet-dalend in de einddatum) en daarna door vrije dagen verlengd tegen geen extra kost.

## Rangschikking

Deterministisch: langste vakantie, minste verlof, hoogste efficiëntie of vroegste periode — altijd met een duidelijke breakdown (dagen, verlof, weekenddagen, feestdagnamen, efficiëntie). De engine bevat geen vertaalstrings; de presentatielaag localiseert.
