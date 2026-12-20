"""Voegt data/nieuw.json samen in data/data.json (en de ingebouwde kopie in de app).
Verhoogt 'versie' alleen als de lijst echt verandert; de app haalt dan bij de volgende start de nieuwe lijst op.
Gebruik: python3 tools/bouw_data.py"""
import datetime, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA, NIEUW = ROOT / 'data/data.json', ROOT / 'data/nieuw.json'
INGEBOUWD = ROOT / 'app/src/main/assets/data.js'
VELDEN = ['id', 'titel', 'jaar', 'lijst', 'genre', 'onderwerp', 'beschrijving', 'duur', 'imdb', 'rt', 'taal', 'streaming', 'labels', 'tip_van', 'playlist']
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
    docs[d['id']] = {v: d.get(v) for v in VELDEN if v not in ('labels', 'tip_van') or d.get(v)}

nieuwe_docs = list(docs.values())
if nieuwe_docs == data['docs']:
    print('Geen wijzigingen.'); raise SystemExit(0)
data['docs'] = nieuwe_docs
data['versie'] = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M')
data['bron'] = 'FMT Documentaires en FMT Muziekdocs (Erwin Blom), aangevuld met de beste docu-lijsten van o.a. Volkskrant, Letterboxd en BFI'
DATA.write_text(json.dumps(data, ensure_ascii=False, indent=0) + '\n')
INGEBOUWD.write_text('window.DOCS_INGEBOUWD=' + json.dumps(data, ensure_ascii=False) + ';\n')
print(f"{len(nieuwe_docs)} titels, versie {data['versie']}")
