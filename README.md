# Waterhoogte Nederland

Mobielvriendelijke viewer voor het getij in heel Nederland: typ een plaatsnaam (of gebruik je
huidige locatie) en het dichtstbijzijnde van 84 getijstations van Rijkswaterstaat wordt automatisch gekozen.
Per station: meting, verwachting van Rijkswaterstaat en astronomisch getij, met een tijdschuif die op iOS én Android werkt.

Live: https://waterhoogte.vercel.app

Afgeleid van [waterhoogte-waddenzee](https://github.com/Lubberts-Maritiem/waterhoogte-waddenzee); het
Waddenzee-overzicht van die site zit hier ook in, op `/waddenzee`.

## Hoe het werkt

| Bestand | Wat |
|---|---|
| `index.html` | Hoofdpagina. Zoekt woonplaatsen (geen straten, adressen of postcodes) via de [PDOK Locatieserver](https://www.pdok.nl/pdok-locatieserver) (werkt direct vanuit de browser, geen sleutel nodig), kiest het dichtstbijzijnde station uit `stations.js` en haalt de data per station op via `api/data?code=...`. Toont ook de 6 stations in de buurt. |
| `stations.js` | De 84 getijstations met coördinaten en RWsOS-code. Gedeeld door `index.html` en `api/data.js`. |
| `waddenzee.html` | Waddenzee-overzicht op `/waddenzee`: 16 vaste locaties met hun waarden naast elkaar. Haalt data op via `api/data`. |
| `chart.html` | Grafiekweergave zoals de RWsOS-viewer voor de 16 Waddenzee-locaties, op `/chart`. Instellingen via de link: `/chart?loc=terschelling-west&theme=light`. |
| `api/data.js` | Vercel serverless functie. Haalt meting en getij live op bij de openbare [Rijkswaterstaat Waterwebservices](https://rijkswaterstaatdata.nl/waterdata/), en de verwachting ("rws eindverwachting", ruim 9 dagen vooruit) uit RWsOS. Ligt RWsOS plat, dan de 48-uurs verwachting van de Waterwebservices. Zonder parameter: de 16 Waddenzee-locaties. Met `?code=vlissingen`: één station uit `stations.js`. Vercel bewaart elk antwoord 10 minuten in de cache. |
| `manifest.webmanifest`, `icons/` | Maakt de site installeerbaar als app (Android: "App installeren", iOS: "Zet op beginscherm"). |
| `sw.js` | Service worker: nodig voor installatie en toont offline de laatst opgehaalde gegevens. Bewaart `/`, `/waddenzee` en `/chart` apart, en de data per station. |
| `install.js` | Eenmalige melding om de site als app te installeren. |
| `xmas.js` | Tijdelijk kerstthema op het Waddenzee-overzicht (1 december t/m 6 januari). Weghalen: bestand en de script-regel in `waddenzee.html` verwijderen. |
| `vercel.json` | `cleanUrls` (zodat `/chart` en `/waddenzee` werken), maximaal 60 seconden voor de functie, en `/nederland` verwijst naar `/`. |

De Waterwebservices staan geen directe aanvragen vanuit de browser toe (geen CORS), daarom loopt het via de functie.
De pagina's verversen zichzelf elke 10 minuten zolang ze openstaan.

## Station kiezen

- **Dichtstbijzijnd**: hemelsbreed, met een kleine voorkeur voor stations die ook een meting (+2 km) en
  verwachting (+3 km) hebben. Wijkt de keuze af van het allerdichtstbijzijnde station, dan staat dat erbij.
- **Woonplaatsen**: het middelpunt van een woonplaatsgebied ligt bij kustplaatsen vaak in zee (Harlingen, Vlieland).
  Daarom wordt voor een woonplaats het middelpunt (mediaan) van de postcodes in die plaats gebruikt.
- **Ver van zee**: vanaf 10 km verschijnt een melding dat het getij kan afwijken en dat er achter sluizen en dammen
  (IJsselmeer, Grevelingen e.d.) geen getij is; vanaf 40 km dat er geen getijdewater in de buurt is.
- **Links**: `/?plaats=Zierikzee` zoekt de plaats op, `/#vlissingen` opent direct een station.
  Zonder link opent de laatst gebruikte plek of het laatst gekozen station.

## Stationslijst

`stations.js` bevat alle locaties waarvoor de Waterwebservices astronomisch getij leveren, behalve drie in
Duitsland zonder meting of verwachting (Knock, Pogum, Dukegat). De RWsOS-code per station is gekoppeld op ligging
(binnen 1,5 km) en gecontroleerd door de RWsOS-verwachting naast het getij te leggen (correlatie ≥ 0,85).
De locaties van RWsOS staan in het antwoord van
`https://rwsos.rws.nl/wb-api/dd/2.0/timeseries?observationTypeId=WT&sourceName=h_6&startTime=...&endTime=...` zonder `locationCode`.

Bijzonderheden:
- **Holwerd**: meting van `holwerd.vaargeul`, getij van `holwerd.veersteiger`, verwachting uit RWsOS (`HOLW`).
- **Eemshaven**: de Waterwebservices leveren hier nu geen meting; wel getij en (via RWsOS, `EMSH`) de verwachting.

De 16 locaties van het Waddenzee-overzicht staan bovenaan `api/data.js` (`LOCATIONS`).

## App-icoon aanpassen

Vervang de PNG's in `icons/` door eigen bestanden met dezelfde namen en afmetingen (192, 512, maskable 512,
apple-touch 180, favicon 32). Verhoog daarna `CACHE` in `sw.js` zodat telefoons de nieuwe versie ophalen.

## Lokaal testen

```bash
npx vercel dev
```

Bron: Rijkswaterstaat (meting en verwachting zijn ruwe, niet-gevalideerde gegevens). Locaties: PDOK.
