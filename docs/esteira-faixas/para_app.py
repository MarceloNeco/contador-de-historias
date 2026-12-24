"""Converte os capítulos montados pelo capitulo.py (partitura de página) para o formato do APP (`partitura/1`,
ficha docs/specs/historia-em-faixas.md) e escreve o `acervo-entrada.json` (uma entrada por capítulo, formato do
acervo particular, ficha docs/specs/livro-particular.md).

Uso: python3 -I para_app.py roteiro.json pasta_do_site pasta_saida entrega.json capa.jpg
  entrega.json = {"prefixo_id": "p_x", "pasta": "x", "serie": "Nome da série", "idade": "10+", "tema": "...",
                  "criadaEm": "2026-01-01T00:00:00+00:00",
                  "titulos": {"0": "Abertura"}  (opcional; senão usa o título do capítulo),
                  "producao": {"<n do capítulo>" ou "*": {fornecedor, vozes, ...}}}
Saída: pasta_saida/capNN/{partitura.json, vozes.mp3, efeitos.mp3, musica.mp3, capa.jpg} e pasta_saida/acervo-entrada.json.
Confere cada partitura com as mesmas regras do `validar` do faixas.js."""
import sys, json, os, shutil
rot = json.load(open(sys.argv[1], encoding='utf-8')); site, saida = sys.argv[2], sys.argv[3]
ent = json.load(open(sys.argv[4], encoding='utf-8')); capa = sys.argv[5]
acervo = []
for c in rot['capitulos']:
    n = c['n']; pasta = f'cap{n:02d}'; p0 = json.load(open(f'{site}/{pasta}/partitura.json', encoding='utf-8'))
    if p0.get('sem_audio'): sys.exit(f'capítulo {n} ainda não tem áudio')
    id_ = f"{ent['prefixo_id']}_{pasta}"; titulo = ent.get('titulos', {}).get(str(n), c['titulo'])
    p = {'formato': 'partitura/1', 'id': id_, 'titulo': titulo, 'duracao': p0['duracao'], 'capa': 'capa.jpg',
         'vozes': {k: {'nome': v['nome']} for k, v in p0['vozes'].items()},
         'faixas': {'vozes': {'arquivo': 'vozes.mp3', 'falas': [{'t': f['t'], 'fim': f['fim'], 'quem': f['quem'], 'texto': f['texto']} for f in p0['faixas']['vozes']]},
                    'efeitos': {'arquivo': 'efeitos.mp3', 'sons': [{'t': e['t'], 'fim': e['fim'], 'nome': e['nome']} for e in p0['faixas']['efeitos']]},
                    'musica': {'arquivo': 'musica.mp3', 't': 0, 'fim': p0['duracao'], 'repete': False, 'nome': p0['faixas']['musica'][0]['nome']}},
         'producao': dict(ent['producao'].get(str(n), ent['producao'].get('*', {})), vozes_usadas={k: v['voz'] for k, v in p0['vozes'].items()})}
    # as regras do validar() do app
    assert p['duracao'] > 0 and p['faixas']['vozes']['falas']
    for f in p['faixas']['vozes']['falas']: assert f['fim'] > f['t'] >= 0 and f['texto'] and f['quem'] in p['vozes'], f
    os.makedirs(f'{saida}/{pasta}', exist_ok=True)
    json.dump(p, open(f'{saida}/{pasta}/partitura.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for a in ('vozes.mp3', 'efeitos.mp3', 'musica.mp3'):
        shutil.copy(f'{site}/{pasta}/{a}', f'{saida}/{pasta}/{a}')
        assert os.path.getsize(f'{saida}/{pasta}/{a}') < 30 * 1024 * 1024
    shutil.copy(capa, f'{saida}/{pasta}/capa.jpg')
    # texto do capítulo para o leitor comum: os parágrafos, sem a linha do título
    pars = {}
    for f in c['falas']: pars.setdefault(f['p'], []).append(f)
    linhas = [('— ' + ' — '.join(f['texto'] for f in fs)) if fs[0].get('fala') else fs[0]['texto'] for _, fs in sorted(pars.items())]
    if n > 0: linhas = linhas[1:]
    acervo.append({'id': id_, 'titulo': titulo, 'texto': '\n\n'.join(linhas), 'idade': ent['idade'], 'tema': ent['tema'],
                   'serie': ent['serie'], 'ordem': n + 1, 'criadaEm': ent['criadaEm'], 'pasta': f"{ent['pasta']}/{pasta}/"})
json.dump({'historias': acervo}, open(f'{saida}/acervo-entrada.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(acervo), 'capítulos no formato do app;', round(sum(json.load(open(f"{saida}/cap{c['n']:02d}/partitura.json"))['duracao'] for c in rot['capitulos']) / 60, 1), 'min')
