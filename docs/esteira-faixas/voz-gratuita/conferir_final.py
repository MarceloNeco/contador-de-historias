"""Confere o arquivo final: corta cada fala do vozes.mp3 pelo tempo da partitura e manda o Whisper ouvir; mede os efeitos
dentro e fora das janelas. Uso: python3 conferir_final.py pasta_montada gravado.json [de quantas em quantas falas]"""
import sys, json, re, subprocess, unicodedata, difflib
import numpy as np
from faster_whisper import WhisperModel
def n(t):
    t = unicodedata.normalize('NFD', t.lower()); return re.sub(r'[^a-z0-9]', '', ''.join(c for c in t if unicodedata.category(c) != 'Mn'))
def pcm(arq, a=None, b=None):
    cmd = ['ffmpeg', '-v', 'error'] + (['-ss', f'{a:.3f}', '-t', f'{b - a:.3f}'] if a is not None else []) + ['-i', arq, '-ar', '16000', '-ac', '1', '-f', 's16le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, dtype=np.int16).astype(np.float32) / 32768
P = sys.argv[1]; p = json.load(open(P + '/partitura.json')); g = {x['texto']: x for x in json.load(open(sys.argv[2]))['pedacos'] if x['tipo'] != 'som'}
passo = int(sys.argv[3]) if len(sys.argv) > 3 else 1
w = WhisperModel('small', device='cpu', compute_type='int8'); falas = p['faixas']['vozes']['falas']; pior = []; iguais = 0; tot = 0
for i in range(0, len(falas), passo):
    f = falas[i]; x = pcm(P + '/vozes.mp3', max(0, f['t'] - 0.05), f['fim'] + 0.05)
    sg, _ = w.transcribe(x, language='pt', beam_size=5, condition_on_previous_text=False)
    ouv = ' '.join(s.text.strip() for s in sg); antes = g[f['texto']]
    r = difflib.SequenceMatcher(None, [n(q) for q in antes['ouvido'].split()], [n(q) for q in ouv.split() if n(q)], autojunk=False).ratio()
    tot += 1; iguais += r >= 0.8
    if r < 0.8: pior.append((f['t'], antes['ouvido'][:40], ouv[:40]))
print(p['id'], f'{iguais} de {tot} falas soam no arquivo final como soavam no pedaço gravado')
for x in pior[:8]: print('   diferente:', x)
v = pcm(P + '/vozes.mp3'); rms = lambda a: 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-9)
sil = [rms(v[int(a['fim'] * 16000) + 800:int(b['t'] * 16000) - 800]) for a, b in zip(falas, falas[1:]) if b['t'] - a['fim'] > 0.25]
print('   silêncio entre as falas (dB, o mais alto):', round(max(sil), 1), '| duração do arquivo', round(len(v) / 16000, 2), 'partitura', p['duracao'])
e = pcm(P + '/efeitos.mp3'); sons = p['faixas']['efeitos']['sons']; mask = np.zeros(len(e), bool)
for s in sons:
    a, b = int(s['t'] * 16000), int(s['fim'] * 16000); mask[a:b + 16000] = True
    print(f"   efeito {s['nome']:16} {s['t']:7.2f} a {s['fim']:7.2f}: {rms(e[a:b]):6.1f} dB")
print('   fora dos efeitos:', round(rms(e[~mask]), 1), 'dB')
