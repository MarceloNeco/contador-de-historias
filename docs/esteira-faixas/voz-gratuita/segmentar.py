"""Parte o texto de uma história comum do acervo em pedaços para gravar: narração, fala e marcador de som.
Uso: python3 -I segmentar.py historias.json <id> saida.json
Regras: parágrafo = linha; "[som:x]" vira evento; linha que começa com travessão alterna fala e narração a cada " — ";
linha com ": — " no meio é narração seguida de fala. Cada pedaço é um trecho exato do texto (confere no fim)."""
import sys, json, re
d = json.load(open(sys.argv[1], encoding='utf-8')); h = [x for x in d['historias'] if x['id'] == sys.argv[2]][0]
segs = []; RE = re.compile(r'\[som:\s*([a-zà-ú]+)\s*\]', re.I)
for p, linha in enumerate(h['texto'].split('\n')):
    linha = linha.strip()
    if not linha: continue
    m = RE.fullmatch(linha)
    if m: segs.append({'p': p, 'tipo': 'som', 'som': m.group(1).lower()}); continue
    assert not RE.search(linha), linha
    if linha.startswith('— '):
        partes = linha[2:].split(' — ')
        for i, t in enumerate(partes): segs.append({'p': p, 'tipo': 'fala' if i % 2 == 0 else 'narr', 'texto': t.strip()})
    elif ': — ' in linha:
        a, b = linha.split(': — ', 1); assert ' — ' not in b, linha
        segs.append({'p': p, 'tipo': 'narr', 'texto': a.strip() + ':'}); segs.append({'p': p, 'tipo': 'fala', 'texto': b.strip()})
    else:
        segs.append({'p': p, 'tipo': 'narr', 'texto': linha})
for s in segs:
    if s['tipo'] != 'som': assert s['texto'] and s['texto'] in h['texto'], s
json.dump({'id': h['id'], 'titulo': h['titulo'], 'segs': segs}, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
nf = 0
for s in segs:
    if s['tipo'] == 'fala': nf += 1; print(f"{nf:3} FALA  {s['texto']}")
    elif s['tipo'] == 'narr': print(f"    narr  {s['texto'][:110]}")
    else: print(f"    [som:{s['som']}]")
