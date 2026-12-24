# monta as faixas (vozes, efeitos, musica) e a mistura a partir da partitura
import json, subprocess, sys, re
B, OUT = sys.argv[1], sys.argv[2]
p = json.load(open(OUT + '/partitura.json', encoding='utf-8'))
DUR = p['duracao']
def media(arq):   # (volume medio, pico) em dB
    r = subprocess.run(['ffmpeg','-hide_banner','-i',arq,'-af','volumedetect','-f','null','-'], capture_output=True, text=True).stderr
    return float(re.search(r'mean_volume: (-?[\d.]+) dB', r).group(1)), float(re.search(r'max_volume: (-?[\d.]+) dB', r).group(1))
def dur(arq):
    return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',arq], capture_output=True, text=True).stdout)
def faixa(eventos, saida, alvo_db=None):
    ins, filt, nomes = [], [], []
    for i, e in enumerate(eventos):
        arq = f"{B}/{e['arq']}.mp3"; ins += ['-i', arq]
        g = e.get('ganho', 1.0)
        alvo = e.get('alvo', alvo_db)
        if alvo is not None:                      # volume medido, nunca "no olho": chega ao alvo sem estourar o pico
            m, pico = media(arq)
            g *= 10 ** (min(alvo - m, -3 - pico) / 20)
        d = min(e.get('dur', dur(arq)), DUR - e['t'])
        f = f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{d},volume={g:.4f}"
        if e.get('entra'): f += f",afade=t=in:st=0:d={e['entra']}"
        if e.get('some'): f += f",afade=t=out:st={max(0, d - e['some'])}:d={e['some']}"
        f += f",adelay={int(e['t']*1000)}:all=1[a{i}]"
        filt.append(f); nomes.append(f"[a{i}]")
        e['fim'] = round(e['t'] + d, 2)
    filt.append(''.join(nomes) + f"amix=inputs={len(eventos)}:normalize=0:duration=longest,apad=whole_dur={DUR},atrim=0:{DUR}[o]")
    subprocess.run(['ffmpeg','-v','error','-y'] + ins + ['-filter_complex', ';'.join(filt), '-map','[o]','-c:a','pcm_s16le', saida], check=True)
T = OUT + '/tmp_'
faixa(p['faixas']['vozes'], T+'vozes.wav', alvo_db=-21)
faixa(p['faixas']['efeitos'], T+'efeitos.wav')
faixa(p['faixas']['musica'], T+'musica_cheia.wav')
# a musica abaixa sozinha quando alguem fala
subprocess.run(['ffmpeg','-v','error','-y','-i',T+'musica_cheia.wav','-i',T+'vozes.wav','-filter_complex',
  '[0:a][1:a]sidechaincompress=threshold=0.04:ratio=4:attack=200:release=1200[o]','-map','[o]','-c:a','pcm_s16le',T+'musica.wav'], check=True)
for n in ('vozes','efeitos','musica'):
    subprocess.run(['ffmpeg','-v','error','-y','-i',T+n+'.wav','-b:a','112k','-map_metadata','-1',f'{OUT}/{n}.mp3'], check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',T+'vozes.wav','-i',T+'efeitos.wav','-i',T+'musica.wav','-filter_complex',
  '[0:a][1:a][2:a]amix=inputs=3:normalize=0,alimiter=limit=0.95[o]','-map','[o]','-b:a','128k','-map_metadata','-1',f'{OUT}/mistura.mp3'], check=True)
json.dump(p, open(OUT + '/partitura.json','w',encoding='utf-8'), ensure_ascii=False, indent=1)
