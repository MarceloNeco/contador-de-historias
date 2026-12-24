# gera as 11 falas da cena com as vozes abertas do Kokoro (Apache 2.0), uma por arquivo
import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = sys.argv[1]; SAIDA = sys.argv[2]
vozes = {n: np.fromfile(f'{K}/{n}.bin', dtype=np.float32).reshape(-1, 1, 256) for n in ('pf_dora', 'pm_alex', 'pm_santa')}
np.savez(f'{K}/vozes.npz', **vozes)
k = Kokoro(f'{K}/model.onnx', f'{K}/vozes.npz')
FALAS = json.load(open(sys.argv[3], encoding='utf-8'))
for f in FALAS:
    amostras, taxa = k.create(f['texto'], voice=f['voz'], speed=f.get('vel', 1.0), lang='pt-br')
    sf.write(f"{SAIDA}/{f['arq']}.wav", amostras, taxa)
    print(f['arq'], f['voz'], round(len(amostras) / taxa, 2), 's')
