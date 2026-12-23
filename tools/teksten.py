"""Zet geschreven teksten (kort, beschrijving en Engelse varianten) in data/data.json en data/nieuw.json.
Invoer: een JSON-bestand per video-id met de sleutels k (kort), ke (kort_en), b (beschrijving), be (beschrijving_en),
oe (onderwerp_en) en te (taal_en). Draai daarna python3 tools/bouw_data.py.
Gebruik: python3 tools/teksten.py teksten.json"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
VELD = {'k': 'kort', 'ke': 'kort_en', 'b': 'beschrijving', 'be': 'beschrijving_en', 'oe': 'onderwerp_en', 'te': 'taal_en'}

teksten = json.loads(pathlib.Path(sys.argv[1]).read_text())
for naam in ('data/data.json', 'data/nieuw.json'):
    p = ROOT / naam
    data = json.loads(p.read_text())
    n = 0
    for d in data['docs']:
        t = teksten.get(d['id'])
        if not t: continue
        for k, v in t.items():
            if k in VELD and v: d[VELD[k]] = v
        n += 1
    if naam == 'data/data.json':
        p.write_text(json.dumps(data, ensure_ascii=False, indent=0) + '\n')
    else:
        p.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
    print(f'{naam}: {n} titels bijgewerkt')
