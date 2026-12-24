# põe na partitura o tempo de cada palavra do roteiro (alinhando o roteiro com o que o reconhecedor ouviu)
import json, re, sys, unicodedata, difflib
P = sys.argv[1]; p = json.load(open(P, encoding='utf-8')); ouv = json.load(open(sys.argv[2], encoding='utf-8'))
def n(t):
    t = unicodedata.normalize('NFD', t.lower()); return re.sub(r'[^a-z0-9]', '', ''.join(c for c in t if unicodedata.category(c) != 'Mn'))
for f in p['faixas']['vozes']:
    d = f['fim'] - f['t']
    rot = f['texto'].split()
    ws = [w for w in ouv[f['arq']]['palavras'] if n(w[0])]
    tempos = [None] * len(rot)
    sm = difflib.SequenceMatcher(None, [n(x) for x in rot], [n(w[0]) for w in ws], autojunk=False)
    for a, b, k in sm.get_matching_blocks():
        for i in range(k): tempos[a + i] = (ws[b + i][1], ws[b + i][2])
    certas = sum(1 for x in tempos if x)
    # palavras que o reconhecedor não achou: reparte o intervalo entre as vizinhas conhecidas
    i = 0
    while i < len(rot):
        if tempos[i] is None:
            j = i
            while j < len(rot) and tempos[j] is None: j += 1
            ini = tempos[i - 1][1] if i else 0.0
            fim = tempos[j][0] if j < len(rot) else d
            passo = max(0.0, fim - ini) / (j - i)
            for k in range(i, j): tempos[k] = (ini + passo * (k - i), ini + passo * (k - i + 1))
            i = j
        else: i += 1
    f['palavras'] = [[round(min(a, d), 2), round(min(max(b, a + 0.05), d), 2)] for a, b in tempos]
    f['conferido'] = ouv[f['arq']]['igual']
    print(f['arq'], f'{certas}/{len(rot)} palavras achadas', 'igual', f['conferido'])
json.dump(p, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
