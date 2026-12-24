"""Gera as falas com as vozes ABERTAS e gratuitas do Kokoro (Apache 2.0), uma por arquivo, confere cada uma com o
Whisper e grava o mesmo *.corte.json que o cortar.py (para o capitulo.py montar igual).

Uso: python3 falar_kokoro.py roteiro.json elenco.json pasta_kokoro pasta_falas DE-ATE
  elenco.json = {"<personagem>": {"voz": "pm_santa", "vel": 0.92, "P": 0.9, "F": 0.96}}
  P muda a altura da voz; F muda o "tamanho" de quem fala (menor que 1 = corpo maior; criança = maior que 1).
  pasta_kokoro tem model.onnx e os .bin das vozes (huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX).
Precisa de: pip install kokoro-onnx soundfile faster-whisper; ffmpeg com rubberband.
As direções entre colchetes ([whispering]) não são usadas: estas vozes não sussurram nem gritam."""
import sys, json, re, os, subprocess, unicodedata, difflib
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel

def n(t):
    t = unicodedata.normalize('NFD', t.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in t if unicodedata.category(c) != 'Mn'))

rot = json.load(open(sys.argv[1], encoding='utf-8')); elenco = json.load(open(sys.argv[2], encoding='utf-8'))
K, SAIDA = sys.argv[3], sys.argv[4]; de, ate = (int(x) for x in sys.argv[5].split('-'))
os.makedirs(SAIDA, exist_ok=True)
nomes = sorted({e['voz'] for e in elenco.values()})
np.savez(f'{K}/vozes.npz', **{v: np.fromfile(f'{K}/{v}.bin', dtype=np.float32).reshape(-1, 1, 256) for v in nomes})
k = Kokoro(f'{K}/model.onnx', f'{K}/vozes.npz'); w = WhisperModel('small', device='cpu', compute_type='int8')
for c in rot['capitulos']:
    if not de <= c['n'] <= ate: continue
    out = []
    for i, f in enumerate(c['falas']):
        e = elenco[f['quem']]; nome = f"c{c['n']:02d}_f{i:03d}"; bruto = f'{SAIDA}/{nome}.bruto.wav'; arq = f'{SAIDA}/{nome}.wav'
        texto = f['texto'] if not f['texto'].isupper() else f['texto'].capitalize()   # tudo em maiúsculas é lido letra a letra
        som, taxa = k.create(texto, voice=e['voz'], speed=e.get('vel', 1.0), lang='pt-br')
        sf.write(bruto, som, taxa)
        P, F = e.get('P', 1.0), e.get('F', 1.0)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', bruto, '-af',
            f'asetrate={taxa}*{F},aresample={taxa},atempo={1 / F:.4f},rubberband=pitch={P / F:.4f}:formant=preserved,highpass=f=70,'
            'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,'
            'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse', '-ar', '44100', '-ac', '1', arq], check=True)
        os.remove(bruto)
        pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', arq, '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True).stdout
        x = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768; d = len(x) / 16000
        segs, _ = w.transcribe(x, language='pt', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
        ws = [(p.word.strip(), p.start, p.end) for s in segs for p in s.words if n(p.word)]
        pal = [p for p in f['texto'].split() if n(p)]
        sm = difflib.SequenceMatcher(None, [n(p) for p in pal], [n(p[0]) for p in ws], autojunk=False)
        par = [None] * len(pal)
        for a, b, t in sm.get_matching_blocks():
            for j in range(t): par[a + j] = b + j
        out.append({'arq': nome, 'cap': c['n'], 'i': i, 'dur': round(d, 2), 'conferido': round(sm.ratio(), 2),
                    'ouvido': ' '.join(p[0] for p in ws),
                    'palavras': [[p, round(ws[par[j]][1], 2), round(ws[par[j]][2], 2)] if par[j] is not None else [p, None, None] for j, p in enumerate(pal)]})
        print(nome, f['quem'], f'{d:6.2f}s conferido {sm.ratio():.2f}', '' if sm.ratio() >= 0.8 else '  <-- OUVIR: ' + out[-1]['ouvido'][:70], flush=True)
    json.dump(out, open(f"{SAIDA}/kokoro_c{c['n']:02d}.corte.json", 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
