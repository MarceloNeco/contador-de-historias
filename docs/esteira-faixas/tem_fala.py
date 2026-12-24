"""Confere se há voz humana falando num efeito (o reconhecedor não deve achar fala).
Uso: python3 tem_fala.py efeito1.mp3 efeito2.mp3 ..."""
import sys, subprocess
import numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
for a in sys.argv[1:]:
    bruto = subprocess.run(['ffmpeg', '-v', 'error', '-i', a, '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True).stdout
    som = np.frombuffer(bruto, dtype=np.int16).astype(np.float32) / 32768
    segs, info = m.transcribe(som, vad_filter=True, beam_size=5)
    achou = [(round(s.start, 1), s.text.strip(), round(s.no_speech_prob, 2)) for s in segs]
    print(a.split('/')[-1], 'fala detectada:', achou if achou else 'nenhuma', flush=True)
