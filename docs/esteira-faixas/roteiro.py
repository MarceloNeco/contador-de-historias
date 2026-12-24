"""Tira o roteiro (quem fala o quê) de um texto com um parágrafo por linha.

Uso: python3 -I roteiro.py texto.txt config.json roteiro.json

Regras:
- parágrafo que começa com travessão ("— ") é fala; dentro dele, " — " alterna fala e narração;
- todo o resto é narração;
- capítulo começa na linha que casa com config["capitulo"] (regex); o que vem antes é a abertura;
- linhas que casam com config["rodape"] (regex, opcional) ficam fora (não são narração);
- quem fala é atribuído à mão: config["falas"][<n do capítulo>] = lista de personagens, um por parágrafo de fala,
  na ordem; config["jeito"] (opcional) = {"<cap>:<nº do parágrafo de fala>": "[whispering]"} (direção, não é texto).
No fim confere: o roteiro remontado tem de ser idêntico ao texto de entrada (fora rodapé e linhas vazias).
"""
import sys, json, re

def partes(par):
    if not par.startswith('— '):
        return [('narr', par)]
    ps = par[2:].split(' — ')
    return [('fala' if i % 2 == 0 else 'narr', p) for i, p in enumerate(ps)]

def remonta(pedacos):
    if pedacos[0][0] == 'fala':
        return '— ' + ' — '.join(t for _, t in pedacos)
    return pedacos[0][1]

def main(arq_texto, arq_cfg, arq_saida):
    cfg = json.load(open(arq_cfg, encoding='utf-8'))
    linhas = [l.rstrip('\n') for l in open(arq_texto, encoding='utf-8')]
    rod = re.compile(cfg['rodape']) if cfg.get('rodape') else None
    fora = [l for l in linhas if rod and rod.search(l)]
    pars = [l for l in linhas if l.strip() and not (rod and rod.search(l))]
    re_cap = re.compile(cfg['capitulo'])
    caps = [{'n': 0, 'titulo': cfg.get('abertura', 'Abertura'), 'pars': []}]
    for p in pars:
        if re_cap.search(p):
            caps.append({'n': len(caps), 'titulo': p, 'pars': []})
        caps[-1]['pars'].append(p)
    saida = {'livro': cfg['livro'], 'vozes': cfg['vozes'], 'rodape_fora': fora, 'capitulos': []}
    for c in caps:
        quem = list(cfg['falas'].get(str(c['n']), []))
        falas, k = [], 0
        for ip, par in enumerate(c['pars']):
            ps = partes(par)
            if ps[0][0] == 'fala':
                if k >= len(quem):
                    sys.exit(f"capítulo {c['n']}: falta dizer quem fala no parágrafo de fala nº {k+1}: {par[:60]}")
                q, k = quem[k], k + 1
                jeito = cfg.get('jeito', {}).get(f"{c['n']}:{k}")
            for tipo, t in ps:
                f = {'p': ip, 'quem': q if tipo == 'fala' else 'narrador', 'texto': t}
                if tipo == 'fala':
                    f['fala'] = True
                    if jeito: f['jeito'] = jeito
                if f['quem'] not in cfg['vozes']:
                    sys.exit(f"personagem sem voz no elenco: {f['quem']}")
                falas.append(f)
        if k != len(quem):
            sys.exit(f"capítulo {c['n']}: sobraram {len(quem)-k} nomes na lista de quem fala")
        # conferência: remontar e comparar
        rem = []
        for ip in range(len(c['pars'])):
            ped = [('fala' if f.get('fala') else 'narr', f['texto']) for f in falas if f['p'] == ip]
            rem.append(remonta(ped))
        if rem != c['pars']:
            sys.exit(f"capítulo {c['n']}: o roteiro remontado NÃO bate com o texto")
        saida['capitulos'].append({'n': c['n'], 'titulo': c['titulo'], 'falas': falas})
    json.dump(saida, open(arq_saida, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    tot = {}
    for c in saida['capitulos']:
        for f in c['falas']:
            tot[f['quem']] = tot.get(f['quem'], 0) + len(f['texto'])
    print('texto conferido: idêntico. capítulos:', len(saida['capitulos']) - 1, '+ abertura; linhas de rodapé fora:', len(fora))
    print('caracteres por voz:', tot, 'total', sum(tot.values()))

if __name__ == '__main__':
    main(*sys.argv[1:4])
