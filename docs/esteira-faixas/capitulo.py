"""Monta UM capítulo: partitura (tempo de cada fala, efeito e música) e as três faixas em MP3.

Uso: python3 -I capitulo.py roteiro.json N pasta_falas plano.json pasta_efeitos pasta_do_site

- pasta_falas: os WAV cortados (cNN_fIII.wav) e os *.corte.json do cortar.py;
- plano.json: {"musica": {"arquivo": caminho, "nome": texto do crédito, "alvo": -31},
               "efeitos": {"<N>": [{"slug": "vidro", "no": "trecho do texto", "quando": "palavra"|"fim"|"inicio",
                                    "alvo": -27, "dur": 8, "pausa": 0}]},
               "nomes": {"<slug>": "nome para mostrar"}}
  o efeito entra na hora da primeira palavra do trecho ("palavra"), no fim ou no começo da fala que tem o trecho;
  "pausa" abre um silêncio depois dessa fala para o efeito soar sozinho.
- volume sempre medido (nunca "no olho"); a música abaixa sozinha quando alguém fala.
Escreve pasta_do_site/capNN/{partitura.json, vozes.mp3, efeitos.mp3, musica.mp3}."""
import sys, json, glob, os, re, subprocess, unicodedata

LEAD, RABO = 2.0, 4.0
P_TITULO, P_PEDACO, P_PARAGRAFO = 1.3, 0.35, 0.85

def n(t):
    t = unicodedata.normalize('NFD', t.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in t if unicodedata.category(c) != 'Mn'))
def dur(arq):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arq], capture_output=True, text=True).stdout)
def media(arq):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', arq, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.search(r'mean_volume: (-?[\d.]+) dB', r).group(1)), float(re.search(r'max_volume: (-?[\d.]+) dB', r).group(1))

def faixa(eventos, saida, DUR):
    if not eventos:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', str(DUR), '-c:a', 'pcm_s16le', saida], check=True); return
    ins, filt, nomes = [], [], []
    for i, e in enumerate(eventos):
        ins += ['-i', e['_arq']]
        m, pico = media(e['_arq'])
        g = 10 ** (min(e['alvo'] - m, -3 - pico) / 20)      # chega ao alvo sem estourar o pico
        d = min(e.get('dur') or dur(e['_arq']), DUR - e['t'])
        f = f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{d},volume={g:.4f}"
        if e.get('entra'): f += f",afade=t=in:st=0:d={e['entra']}"
        if e.get('some'): f += f",afade=t=out:st={max(0, d - e['some'])}:d={e['some']}"
        f += f",adelay={int(e['t'] * 1000)}:all=1[a{i}]"
        filt.append(f); nomes.append(f'[a{i}]'); e['fim'] = round(e['t'] + d, 2)
    filt.append(''.join(nomes) + f"amix=inputs={len(eventos)}:normalize=0:duration=longest,apad=whole_dur={DUR},atrim=0:{DUR}[o]")
    roteiro = saida + '.filtro'; open(roteiro, 'w').write(';\n'.join(filt))
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex_script', roteiro, '-map', '[o]', '-c:a', 'pcm_s16le', saida], check=True)
    os.remove(roteiro)

def main(arq_rot, N, pasta_falas, arq_plano, pasta_ef, site):
    N = int(N); r = json.load(open(arq_rot, encoding='utf-8')); plano = json.load(open(arq_plano, encoding='utf-8'))
    cap = next(c for c in r['capitulos'] if c['n'] == N)
    corte = {}
    for a in glob.glob(pasta_falas + '/*.corte.json'):
        for x in json.load(open(a, encoding='utf-8')): corte[(x['cap'], x['i'])] = x
    pedidos = list(plano.get('efeitos', {}).get(str(N), []))
    t, vozes, efeitos = LEAD, [], []
    for i, f in enumerate(cap['falas']):
        c = corte.get((N, i))
        if not c: sys.exit(f'falta a fala {i} do capítulo {N} (ainda não foi gerada ou cortada)')
        e = {'t': round(t, 2), 'arq': c['arq'], 'quem': f['quem'], 'texto': ('— ' if f.get('fala') else '') + f['texto'],
             'conferido': c['conferido'], 'alvo': -21, '_arq': f"{pasta_falas}/{c['arq']}.wav", '_dur': c['dur']}
        vozes.append(e)
        pausa = P_TITULO if i == 0 else (P_PEDACO if i + 1 < len(cap['falas']) and cap['falas'][i + 1]['p'] == f['p'] else P_PARAGRAFO)
        for ped in [p for p in pedidos if n(p['no']) in n(f['texto'])]:
            pedidos.remove(ped)
            quando, te = ped.get('quando', 'palavra'), t
            if quando == 'fim': te = t + c['dur'] - 0.15
            elif quando == 'palavra':
                # acha a palavra onde o trecho começa
                pal = c['palavras']; alvo = n(ped['no']); junto = ''; k0 = 0
                for k in range(len(pal)):
                    if n(''.join(p[0] for p in pal[k:])).startswith(alvo): k0 = k; break
                te = t + (pal[k0][1] if pal[k0][1] is not None else c['dur'] * k0 / max(1, len(pal)))
            arq = f"{pasta_ef}/{ped['slug']}.mp3"
            ev = {'t': round(max(0, te), 2), 'arq': ped['slug'], 'nome': plano.get('nomes', {}).get(ped['slug'], ped['slug']),
                  'alvo': ped.get('alvo', -27), '_arq': arq}
            if ped.get('dur'): ev['dur'] = ped['dur']; ev['some'] = min(2.0, ped['dur'] / 3); ev['entra'] = 0.5
            efeitos.append(ev); pausa += ped.get('pausa', 0)
        t += c['dur'] + pausa
    if pedidos: sys.exit('efeito sem lugar (trecho não achado no capítulo): ' + ', '.join(p['no'] for p in pedidos))
    DUR = round(t - pausa + RABO)
    out = f'{site}/cap{N:02d}'; os.makedirs(out, exist_ok=True); T = out + '/tmp_'
    efeitos.sort(key=lambda e: e['t'])
    faixa(vozes, T + 'vozes.wav', DUR); faixa(efeitos, T + 'efeitos.wav', DUR)
    # música: repete até cobrir o capítulo, entra e sai devagar, e abaixa quando alguém fala
    mus = plano['musica']; m, pico = media(mus['arquivo']); g = 10 ** (min(mus.get('alvo', -31) - m, -3 - pico) / 20)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-stream_loop', '-1', '-i', mus['arquivo'], '-i', T + 'vozes.wav', '-filter_complex',
        f"[0:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{DUR},volume={g:.4f},afade=t=in:st=0:d=2,afade=t=out:st={DUR - 4}:d=4[m];"
        "[m][1:a]sidechaincompress=threshold=0.04:ratio=4:attack=200:release=1200[o]", '-map', '[o]', '-t', str(DUR), '-c:a', 'pcm_s16le', T + 'musica.wav'], check=True)
    for nome in ('vozes', 'efeitos', 'musica'):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', T + nome + '.wav', '-b:a', '96k', '-map_metadata', '-1', f'{out}/{nome}.mp3'], check=True)
        os.remove(T + nome + '.wav')
    usadas = {f['quem'] for f in cap['falas']}
    limpa = lambda evs: [{k: v for k, v in e.items() if not k.startswith('_') and k != 'alvo'} for e in evs]
    p = {'formato': 'partitura/0-piloto', 'titulo': cap['titulo'], 'livro': r['livro'], 'duracao': DUR,
         'vozes': {k: {'nome': v['nome'], 'voz': v['voz']} for k, v in r['vozes'].items() if k in usadas},
         'faixas': {'vozes': limpa(vozes), 'efeitos': limpa(efeitos), 'musica': [{'t': 0.0, 'fim': DUR, 'nome': mus['nome']}]}}
    json.dump(p, open(out + '/partitura.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    fracas = [e['arq'] for e in vozes if e['conferido'] < 0.8]
    print(f'capítulo {N}: {DUR} s, {len(vozes)} falas, {len(efeitos)} efeitos; para ouvir (conferido < 0,8):', fracas or 'nenhuma')

if __name__ == '__main__':
    main(*sys.argv[1:7])
