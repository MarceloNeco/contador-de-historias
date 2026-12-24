# confere se há voz humana escondida num arquivo de efeitos (o reconhecedor não deve achar fala)
import sys, subprocess, io, soundfile as sf
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
for a in sys.argv[1:]:
    bruto = subprocess.run(['ffmpeg','-v','error','-i',a,'-ar','16000','-ac','1','-f','wav','-'], capture_output=True).stdout
    som, _ = sf.read(io.BytesIO(bruto), dtype='float32')
    segs, info = m.transcribe(som, vad_filter=True, beam_size=5)
    achou = [(round(s.start,1), s.text.strip(), round(s.no_speech_prob,2)) for s in segs]
    print(a.split('/')[-1], 'fala detectada:', achou if achou else 'nenhuma')
