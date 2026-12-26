"""Monta uma história COMUM do acervo no formato do app (`partitura/1`), a partir dos pedaços gravados pelo gravar.py.

Uso: python3 -I montar.py gravado.json elenco.json <chave no elenco> pasta_efeitos pasta_saida
Escreve pasta_saida/{partitura.json, vozes.mp3, efeitos.mp3}. A música NÃO é copiada: a partitura aponta para um arquivo
da pasta musicas/ do app, em repetição (o tocador abaixa a música enquanto alguém fala). Sem capa.
- O narrador diz o título e depois o texto, na ordem; pausa menor dentro do parágrafo, maior entre parágrafos.
- Cada marcador [som:x] do texto vira um efeito na faixa de efeitos, no ponto em que está: ambiente (chuva, vento…)
  fica tocando até acabar o tempo dele, outro ambiente entrar ou o [som:fim]; som pontual (magia, passos…) toca sozinho.
- Volume sempre medido (nunca "no olho"): cada fala vai a -21 dB de média sem passar de -3 dB de pico.
- Arquivos pequenos: a voz do Kokoro nasce em 24 kHz, então os MP3 saem em 24 kHz, mono, taxa fixa (vozes 48 kbps,
  efeitos 32 kbps). Taxa fixa para o pulo de ponto cair no lugar certo."""
import sys, json, os, re, subprocess
LEAD, RABO = 1.5, 2.5
P_TITULO, P_PEDACO, P_PARAGRAFO = 1.2, 0.35, 0.8
AMBIENTES = {'chuva', 'vento', 'mar', 'floresta', 'fogueira', 'noite'}
NOMES = {'chuva': 'chuva', 'vento': 'vento', 'mar': 'água correndo', 'floresta': 'passarinhos', 'fogueira': 'fogueira', 'noite': 'grilos',
         'magia': 'magia', 'passos': 'passos', 'coracao': 'coração batendo', 'sino': 'sino', 'trovao': 'trovão'}
ALVO_AMB, PICO_AMB, PICO_PONTUAL = -40.0, -14.0, -14.0

def dur(arq):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arq], capture_output=True, text=True).stdout)
def media(arq, filtro=''):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', arq, '-af', filtro + 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.search(r'mean_volume: (-?[\d.]+) dB', r).group(1)), float(re.search(r'max_volume: (-?[\d.]+) dB', r).group(1))
def miolo(arq, limpo):
    """A gravação de um efeito vem com silêncio antes e depois: copia só o miolo para `limpo` e devolve a duração dele."""
    d = dur(arq)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', arq, '-af', 'silencedetect=noise=-55dB:d=0.25', '-f', 'null', '-'], capture_output=True, text=True).stderr
    sil = list(zip([float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', r)], [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r)]))
    a = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    b = sil[-1][0] if sil and sil[-1][1] > d - 0.05 and sil[-1][0] > a + 0.2 else d
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', arq, '-af', f'atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS', limpo], check=True)
    return b - a
def faixa(eventos, saida, DUR):
    """eventos: [{arq, t, ganho, corta (s) ou None, some (s)}] → um WAV mono com tudo no tempo certo"""
    if not eventos:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(DUR), '-c:a', 'pcm_s16le', saida], check=True); return
    partes = []
    for bloco in range(0, len(eventos), 40):          # em blocos, para a linha de comando não ficar gigante
        ev = eventos[bloco:bloco + 40]; ins, filt, nomes = [], [], []
        for i, e in enumerate(ev):
            ins += ['-i', e['arq']]; f = f"[{i}:a]aresample=44100,aformat=channel_layouts=mono"
            if e.get('corta'): f += f",atrim=0:{e['corta']:.3f},afade=t=out:st={max(0, e['corta'] - e['some']):.3f}:d={e['some']}"
            f += f",volume={e['ganho']:.4f},adelay={int(round(e['t'] * 1000))}:all=1[a{i}]"; filt.append(f); nomes.append(f'[a{i}]')
        filt.append(''.join(nomes) + f"amix=inputs={len(ev)}:normalize=0:duration=longest,apad=whole_dur={DUR},atrim=0:{DUR}[o]")
        parte = f'{saida}.b{bloco}.wav'; partes.append(parte)
        subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ';'.join(filt), '-map', '[o]', '-c:a', 'pcm_s16le', parte], check=True)
    ins = []
    for p in partes: ins += ['-i', p]
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ''.join(f'[{i}:a]' for i in range(len(partes))) +
                    f'amix=inputs={len(partes)}:normalize=0:duration=longest[o]', '-map', '[o]', '-c:a', 'pcm_s16le', saida], check=True)
    for p in partes: os.remove(p)

g = json.load(open(sys.argv[1], encoding='utf-8')); el = json.load(open(sys.argv[2], encoding='utf-8'))[sys.argv[3]]
EF, SAIDA = sys.argv[4], sys.argv[5]; FALAS = os.path.dirname(os.path.abspath(sys.argv[1])); os.makedirs(SAIDA, exist_ok=True)
t = LEAD; falas, sons, ev_voz, ev_ef = [], [], [], []; ant_p = None; amb = None   # amb = ambiente tocando: índice em ev_ef
def para_ambiente(quando):
    global amb
    if amb is None: return
    e = ev_ef[amb]; s = sons[e['som']]
    if quando < s['fim'] - 0.05:                        # ainda tocando: desce em 0,9 s a partir daqui
        e['corta'] = max(0.5, quando - e['t'] + 0.9); e['some'] = 0.9; s['fim'] = round(e['t'] + e['corta'], 2)
    amb = None
for ped in g['pedacos']:
    if ped['tipo'] == 'som':
        som = ped['som']
        if som in ('fim', 'parar', 'silencio'): para_ambiente(t); t += 0.3; continue
        arq = f'{EF}/{som}.wav'
        if not os.path.exists(arq): sys.exit(f'falta gravar o efeito "{som}" (gravar_efeitos.js)')
        limpo = f'{SAIDA}/tmp_{som}.wav'; d = miolo(arq, limpo); m, pico = media(limpo)
        if som in AMBIENTES:
            para_ambiente(t); ganho = 10 ** (min(ALVO_AMB - m, PICO_AMB - pico) / 20)
            ev_ef.append({'arq': limpo, 't': t, 'ganho': ganho, 'som': len(sons)}); amb = len(ev_ef) - 1
            sons.append({'t': round(t, 2), 'fim': round(t + d, 2), 'nome': NOMES.get(som, som)}); t += 1.0
        else:
            ganho = 10 ** ((PICO_PONTUAL - pico) / 20)
            ev_ef.append({'arq': limpo, 't': t, 'ganho': ganho, 'som': len(sons)})
            sons.append({'t': round(t, 2), 'fim': round(t + d, 2), 'nome': NOMES.get(som, som)}); t += d + 0.25
        ant_p = None
        continue
    if ped['tipo'] == 'titulo': pausa = 0
    elif ant_p is None: pausa = 0 if not falas else 0.3
    else: pausa = P_PEDACO if ped['p'] == ant_p else P_PARAGRAFO
    if falas and falas[-1].get('_titulo'): pausa = P_TITULO
    t += pausa; arq = f"{FALAS}/{ped['arq']}.wav"; d = dur(arq); m, pico = media(arq)
    ev_voz.append({'arq': arq, 't': t, 'ganho': 10 ** (min(-21 - m, -3 - pico) / 20)})
    f = {'t': round(t, 2), 'fim': round(t + d, 2), 'quem': ped['quem'], 'texto': ped['texto']}
    if ped['palavras'] and all(ped['palavras']): f['palavras'] = ped['palavras']
    if ped['tipo'] == 'titulo': f['_titulo'] = True
    falas.append(f); t += d; ant_p = ped['p']
DUR = int(t + RABO) + 1
para_ambiente(DUR - 1.0)
for s in sons: s['fim'] = min(s['fim'], DUR)
for e in ev_ef:
    if not e.get('corta') and e['t'] + dur(e['arq']) > DUR: e['corta'] = DUR - e['t']; e['some'] = 0.9
for f in falas: f.pop('_titulo', None)
faixa(ev_voz, f'{SAIDA}/tmp_vozes.wav', DUR); faixa(ev_ef, f'{SAIDA}/tmp_efeitos.wav', DUR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{SAIDA}/tmp_vozes.wav', '-ac', '1', '-ar', '24000', '-b:a', '48k', '-map_metadata', '-1', f'{SAIDA}/vozes.mp3'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{SAIDA}/tmp_efeitos.wav', '-ac', '1', '-ar', '24000', '-b:a', '32k', '-map_metadata', '-1', f'{SAIDA}/efeitos.mp3'], check=True)
medidas = {n: media(f'{SAIDA}/tmp_{n}.wav') for n in ('vozes', 'efeitos')}
for a in os.listdir(SAIDA):
    if a.startswith('tmp_'): os.remove(f'{SAIDA}/{a}')
usados = [k for k in el['vozes'] if any(f['quem'] == k for f in falas)]
p = {'formato': 'partitura/1', 'id': g['id'], 'titulo': g['titulo'], 'duracao': DUR, 'capa': False,
     'vozes': {k: {'nome': el['vozes'][k]['nome']} for k in usados},
     'faixas': {'vozes': {'arquivo': 'vozes.mp3', 'falas': falas},
                'efeitos': {'arquivo': 'efeitos.mp3', 'sons': sons},
                'musica': {'arquivo': el['musica']['arquivo'], 't': 0, 'fim': DUR, 'repete': True, 'nome': el['musica']['nome']}},
     'producao': {'fornecedor': 'vozes abertas (padrão)', 'data': el.get('data', ''),
                  'vozes': 'Kokoro-82M (Apache 2.0), três vozes; os personagens se separam pelo tom e pela velocidade',
                  'vozes_usadas': {k: el['vozes'][k]['voz'] for k in usados},
                  'efeitos': 'os sons do próprio app (feitos em código, módulo Som do app.js), gravados e postos no ponto de cada marcador do texto',
                  'musica': el['musica']['nome'] + ', domínio público (CC0), acervo FreePD; é o arquivo da pasta musicas/ do app, em repetição',
                  'capa': 'sem capa',
                  'palavras': 'tempo de cada palavra tirado por reconhecedor de fala aberto (faster-whisper); o app ainda não usa',
                  'receita': 'docs/esteira-faixas/voz-gratuita/', 'creditos': 'CREDITOS.md'}}
assert all(f['fim'] > f['t'] >= 0 and f['texto'] and f['quem'] in p['vozes'] for f in falas)
assert all(b['t'] >= a['fim'] for a, b in zip(falas, falas[1:])) and falas[-1]['fim'] <= DUR
json.dump(p, open(f'{SAIDA}/partitura.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(g['id'], f'{DUR} s ({DUR / 60:.1f} min)', len(falas), 'falas', len(sons), 'efeitos',
      '| vozes média/pico', medidas['vozes'], '| efeitos', medidas['efeitos'],
      '| kB:', {a: os.path.getsize(f'{SAIDA}/{a}') // 1024 for a in sorted(os.listdir(SAIDA))})
