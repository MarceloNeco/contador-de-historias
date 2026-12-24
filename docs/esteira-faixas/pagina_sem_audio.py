"""Do roteiro para a página, ANTES de existir áudio: escreve capitulos.json e capNN/partitura.json
com "sem_audio": true (a página mostra o texto com quem fala e o aviso "vozes a caminho").

Uso: python3 -I pagina_sem_audio.py roteiro.json pasta_do_site
Não sobrescreve capítulo que já tem áudio (partitura sem "sem_audio")."""
import sys, json, os
r = json.load(open(sys.argv[1], encoding='utf-8')); site = sys.argv[2]
vozes = {k: {'nome': v['nome'], 'voz': v['voz']} for k, v in r['vozes'].items()}
lista = []
for c in r['capitulos']:
    pasta = f"cap{c['n']:02d}"; os.makedirs(f'{site}/{pasta}', exist_ok=True)
    arq = f'{site}/{pasta}/partitura.json'
    if os.path.exists(arq):
        p = json.load(open(arq, encoding='utf-8'))
        if not p.get('sem_audio'):
            lista.append({'n': c['n'], 'titulo': p['titulo'], 'pasta': pasta, 'duracao': p['duracao']}); continue
    usadas = {f['quem'] for f in c['falas']}
    p = {'formato': 'partitura/0-piloto', 'titulo': c['titulo'], 'livro': r['livro'], 'sem_audio': True, 'duracao': 0,
         'vozes': {k: v for k, v in vozes.items() if k in usadas},
         'faixas': {'vozes': [{'quem': f['quem'], 'texto': f['texto'], **({'jeito': f['jeito']} if f.get('jeito') else {})}
                              for f in c['falas']], 'efeitos': [], 'musica': []}}
    json.dump(p, open(arq, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    lista.append({'n': c['n'], 'titulo': c['titulo'], 'pasta': pasta, 'duracao': 0, 'sem_audio': True})
json.dump(lista, open(f'{site}/capitulos.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(lista), 'capítulos na lista;', sum(1 for l in lista if l.get('sem_audio')), 'ainda sem áudio')
