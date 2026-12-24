# "ouve" cada fala com o Whisper (aberto, MIT): confere se o que foi falado bate com o roteiro e tira o tempo de cada palavra
import sys, json, re, unicodedata, difflib, subprocess, io
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel
PASTA, FALAS, SAIDA = sys.argv[1], sys.argv[2], sys.argv[3]
m = WhisperModel(sys.argv[4] if len(sys.argv) > 4 else 'small', device='cpu', compute_type='int8')
def limpa(t):
    t = unicodedata.normalize('NFD', t.lower()); t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    return re.findall(r'[a-z0-9]+', t)
out = {}
for f in json.load(open(FALAS, encoding='utf-8')):
    # sem dar o roteiro ao reconhecedor: ele tem de ouvir sozinho, senão a conferência não vale
    bruto = subprocess.run(['ffmpeg','-v','error','-i',f"{PASTA}/{f['arq']}.wav",'-ar','16000','-ac','1','-f','wav','-'], capture_output=True).stdout
    som, _ = sf.read(io.BytesIO(bruto), dtype='float32')
    segs, _ = m.transcribe(som, language='pt', word_timestamps=True, beam_size=5)
    pal = [(w.word.strip(), round(w.start, 2), round(w.end, 2)) for s in segs for w in s.words]
    ouvido = ' '.join(p[0] for p in pal)
    a, b = limpa(f['texto']), limpa(ouvido)
    igual = difflib.SequenceMatcher(None, a, b).ratio()
    out[f['arq']] = {'ouvido': ouvido, 'igual': round(igual, 3), 'palavras': pal}
    print(f['arq'], round(igual, 2), '|', ouvido)
json.dump(out, open(SAIDA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
