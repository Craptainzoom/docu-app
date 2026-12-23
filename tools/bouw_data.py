"""Voegt data/nieuw.json samen in data/data.json (en de ingebouwde kopie in de app).
Verhoogt 'versie' alleen als de lijst echt verandert; de app haalt dan bij de volgende start de nieuwe lijst op.
Deelt elke titel ook in bij de onderwerpen (tegels) en, voor muziekdocu's, een muziekgenre; zie indeel().
Kopieert docs/watchdoc.js (gedeelde indeling en vertalingen) naar de app.
Gebruik: python3 tools/bouw_data.py"""
import datetime, json, pathlib, shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA, NIEUW = ROOT / 'data/data.json', ROOT / 'data/nieuw.json'
INGEBOUWD = ROOT / 'app/src/main/assets/data.js'
VELDEN = ['id', 'titel', 'jaar', 'lijst', 'genre', 'onderwerp', 'beschrijving', 'duur', 'imdb', 'rt', 'taal', 'streaming', 'labels', 'tip_van', 'playlist',
          'onderwerpen', 'muziekgenre', 'kort', 'kort_en', 'beschrijving_en', 'onderwerp_en', 'taal_en']
OPTIONEEL = ('labels', 'tip_van', 'onderwerpen', 'muziekgenre', 'kort', 'kort_en', 'beschrijving_en', 'onderwerp_en', 'taal_en')

# Onderwerpen (tegels). Sleutels moeten overeenkomen met ONDERWERPEN in docs/watchdoc.js.
DEEL_NAAR_ONDERWERP = {
    'maatschappij': 'maatschappij', 'lhbtq': 'maatschappij', 'gezondheid': 'maatschappij', 'religie': 'maatschappij', 'eten': 'maatschappij',
    'geschiedenis': 'geschiedenis', 'oorlog': 'geschiedenis',
    'politiek': 'politiek', 'economie': 'politiek', 'media': 'politiek',
    'natuur': 'natuur',
    'wetenschap': 'wetenschap', 'technologie': 'wetenschap', 'ruimtevaart': 'wetenschap', 'pseudowetenschap': 'wetenschap',
    'sport': 'sport', 'reizen': 'sport',
    'kunst': 'kunst', 'filmgeschiedenis': 'kunst', 'film': 'kunst', 'experimenteel': 'kunst', 'mode': 'kunst', 'cultuur': 'kunst', 'humor': 'kunst',
    'true crime': 'truecrime',
    'biografie': 'mensen', 'familie': 'mensen',
    'muziek': 'muziek',
}
# Muziekgenres (tweede rij tegels bij Muziek), op volgorde: de eerste regel die past wint. Kijkt naar het eerste deel van 'genre'.
MUZIEKGENRES = [
    ('punk', ('punk', 'new wave', 'synthpop')),
    ('metal', ('metal',)),
    ('hiphop', ('hiphop',)),
    ('jazz', ('jazz', 'blues')),
    ('soul', ('soul', 'gospel', 'funk', 'reggae', 'new orleans')),
    ('folk', ('folk', 'americana', 'singer-songwriter', 'country')),
    ('dance', ('elektron', 'techno', 'disco', 'documentaire')),
    ('wereld', ('wereld', 'cubaan', 'flamenco', 'volksmuziek', 'klassiek', 'filmmuziek', 'muziek')),
    ('rock', ('rock', 'grunge', 'indie', 'britpop', 'powerpop')),
    ('pop', ('pop', 'tribute', 'musical')),
]

def muziekgenre(genre):
    eerste = (genre or '').split('/')[0].strip().lower()
    for sleutel, woorden in MUZIEKGENRES:
        if any(w in eerste for w in woorden): return sleutel
    return None

def indeel(d):
    """Vult 'onderwerpen' (hooguit twee) en 'muziekgenre' aan als ze nog niet met de hand zijn gezet."""
    if not d.get('onderwerpen'):
        if d['lijst'] == 'muziek':
            d['onderwerpen'] = ['muziek']
        else:
            o = []
            for deel in (d.get('genre') or '').split('/'):
                k = DEEL_NAAR_ONDERWERP.get(deel.strip().lower())
                if k and k not in o: o.append(k)
            d['onderwerpen'] = o[:2] or ['maatschappij']
    if 'muziek' in d['onderwerpen'] and not d.get('muziekgenre'):
        d['muziekgenre'] = muziekgenre(d.get('genre')) or 'rock'
    return d
VERPLICHT = ['id', 'titel', 'lijst', 'beschrijving']

data = json.loads(DATA.read_text())
nieuw = json.loads(NIEUW.read_text())
afgekeurd = set(nieuw.get('afgekeurd', []))
docs = {d['id']: d for d in data['docs'] if d['id'] not in afgekeurd}
for d in nieuw['docs']:
    mist = [v for v in VERPLICHT if not d.get(v)]
    if mist: raise SystemExit(f"{d.get('titel', d.get('id'))}: ontbreekt {mist}")
    if d['lijst'] not in ('docu', 'muziek'): raise SystemExit(f"{d['titel']}: lijst moet docu of muziek zijn")
    if d['id'] in afgekeurd: continue
    # Bijwerken in plaats van vervangen: velden die alleen in data.json staan (bijv. later geschreven teksten) blijven bewaard
    oud = docs.get(d['id'], {})
    docs[d['id']] = {v: d[v] if v in d else oud.get(v) for v in VELDEN if (v in d or v in oud) and (v not in OPTIONEEL or d.get(v) or oud.get(v))}

for d in docs.values():
    indeel(d)
shutil.copyfile(ROOT / 'docs/watchdoc.js', ROOT / 'app/src/main/assets/watchdoc.js')

nieuwe_docs = list(docs.values())
try:  # ook bijwerken als data.json al met de hand (bijv. door tools/teksten.py) is aangepast maar de app-kopie nog niet
    ingebouwd = json.loads(INGEBOUWD.read_text().split('=', 1)[1].rstrip().rstrip(';'))['docs']
except Exception:
    ingebouwd = None
if nieuwe_docs == data['docs'] and nieuwe_docs == ingebouwd:
    print('Geen wijzigingen.'); raise SystemExit(0)
data['docs'] = nieuwe_docs
data['versie'] = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M')
data['bron'] = 'FMT Documentaires en FMT Muziekdocs (Erwin Blom), aangevuld met de beste docu-lijsten van o.a. Volkskrant, Letterboxd en BFI'
DATA.write_text(json.dumps(data, ensure_ascii=False, indent=0) + '\n')
INGEBOUWD.write_text('window.DOCS_INGEBOUWD=' + json.dumps(data, ensure_ascii=False) + ';\n')
print(f"{len(nieuwe_docs)} titels, versie {data['versie']}")
