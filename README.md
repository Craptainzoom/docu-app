# Watch Doc

Android-app met 250 documentaires en muziekdocu's die gratis op YouTube staan.
Werkt op Android-telefoons, de Nvidia Shield en tv's met Android TV of Google TV.

**Downloaden:** [watch-doc.apk](https://github.com/Craptainzoom/docu-app/releases/latest/download/watch-doc.apk)

De oude link [docu-app.apk](https://github.com/Craptainzoom/docu-app/releases/latest/download/docu-app.apk) blijft werken en levert hetzelfde bestand.

## Installeren
- **Telefoon:** open de link hierboven en sta "installeren uit onbekende bron" toe.
- **Shield of Google TV:** installeer de app *Downloader* (AFTVnews) uit de Play Store, en typ daarin de link hierboven.

Afspelen gaat via SmartTube als dat is geïnstalleerd, en anders via de YouTube-app.

## Website
Dezelfde lijst staat ook als website op **https://craptainzoom.github.io/docu-app/**, met de video's ingebouwd. Werkt op iPhone, iPad en computer. De site staat in de map `docs/` en leest dezelfde `data/data.json` als de app, dus hij groeit vanzelf mee.

Eenmalig aanzetten: *Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main`, map `/docs` → Save*.

### Tips van gebruikers
Via de knop *Toevoegen* (`docs/toevoegen.html`) kunnen bezoekers een docu tippen: naam, titel, YouTube-link en een of meer genres. Inzendingen gaan naar een Google Formulier (instellingen in `docs/tips-config.js`), waarvan de antwoorden in een Google Sheet komen. De dagelijkse zoekronde controleert elke tip (juiste en volledige video, langer dan 20 minuten) en zet goede tips via `data/nieuw.json` online met `"labels": ["tip van gebruiker", ...]` en `"tip_van": "<naam>"`. Het veld `labels` geeft extra genres naast het hoofdgenre.

## De lijst bijwerken
De app haalt bij het starten `data/data.json` uit deze repository op. Pas je dat bestand aan en verhoog je `versie`, dan krijgt iedereen de nieuwe lijst. Een nieuwe APK is daarvoor niet nodig.

Nieuwe titels uit de uitgebreide docu-lijst staan in `data/nieuw.json` (met een lijst `afgekeurd` voor video's die niet de juiste of niet de volledige film zijn). Draai daarna `python3 tools/bouw_data.py`: dat voegt ze samen in `data/data.json`, werkt de ingebouwde kopie in de app bij en zet `versie` op het huidige tijdstip. Zodra dat op `main` staat, laadt de app de nieuwe lijst bij de volgende start.

## Bron
De lijst komt van FMT Documentaires en FMT Muziekdocs van Erwin Blom, met zijn toestemming. Veel video's zijn uploads zonder officiële toestemming. Ze kunnen zonder waarschuwing verdwijnen.
