# monta a partitura da versão B (vozes abertas): os tempos saem da duração medida de cada fala
import json, subprocess, sys
J = sys.argv[1]   # pasta com falas, efeitos e música em .mp3
def dur(a): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{J}/{a}.mp3'],capture_output=True,text=True).stdout)
falas = json.load(open('falas.json', encoding='utf-8'))
QUEM = {'narr':'narrador','mae':'mae','pai':'pai','menino':'menino','menina':'menina'}
PAUSA = {'f01_narr':0.55,'f02_mae':0.5,'f03_menina':0.7,'f04_narr':2.6,'f05_narr':0.7,'f06_menino':0.45,'f07_menina':0.9,'f08_narr':0.65,'f09_pai':0.45,'f10_menino':0.9}
t = 1.5; vz = []; ini = {}; fim = {}
for f in falas:
    d = dur(f['arq']); ini[f['arq']] = t; fim[f['arq']] = t + d
    e = {'t': round(t, 2), 'arq': f['arq'], 'quem': QUEM[f['arq'].split('_')[1]], 'texto': f['texto']}
    if f['arq'] == 'f07_menina': e['jeito'] = 'baixinho'; e['ganho'] = 0.85
    vz.append(e); t += d + PAUSA.get(f['arq'], 0)
DUR = round(fim['f11_narr'] + 7.5)
d5 = fim['f05_narr'] - ini['f05_narr']
efeitos = [
 {'t': 0.0, 'arq': 'e_grilos', 'nome': 'grilos', 'dur': round(ini['f02_mae'] + 4, 1), 'some': 4, 'alvo': -40},
 {'t': round(fim['f04_narr'] - 0.3, 2), 'arq': 'e_porta', 'nome': 'porta fechando', 'alvo': -30},
 {'t': round(ini['f05_narr'] + d5 * 0.45, 2), 'arq': 'e_caminhonete', 'nome': 'motor chegando e desligando (vrum)', 'some': 0.5, 'alvo': -35},
 {'t': round(ini['f08_narr'] + 1.4, 2), 'arq': 'e_passos', 'nome': 'passinhos', 'alvo': -32},
 {'t': round(ini['f11_narr'] + 1.4, 2), 'arq': 'e_grilos', 'nome': 'grilos', 'dur': round(DUR - (ini['f11_narr'] + 1.4), 2), 'entra': 3, 'some': 6, 'alvo': -40},
]
p = {'formato': 'partitura/0-piloto', 'titulo': 'O barulho no quintal', 'duracao': DUR,
 'vozes': {'narrador': {'nome': 'Narrador', 'voz': 'Kokoro Santa, tom mais grave'}, 'mae': {'nome': 'Mamãe', 'voz': 'Kokoro Dora'},
           'pai': {'nome': 'Papai', 'voz': 'Kokoro Alex'}, 'menino': {'nome': 'Tito', 'voz': 'Kokoro Alex, tom bem mais alto'},
           'menina': {'nome': 'Lia', 'voz': 'Kokoro Dora, tom mais alto ("Dora aguda")'}},
 'faixas': {'vozes': vz, 'efeitos': efeitos,
            'musica': [{'t': 0.0, 'arq': 'musica', 'nome': 'Shining Stars (domínio público, FreePD)', 'entra': 2, 'some': 7, 'abaixa_com_a_voz': True, 'alvo': -29}]}}
json.dump(p, open(sys.argv[2] + '/partitura.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('duracao', DUR); [print(e['t'], e['arq']) for e in vz]; [print(e['t'], e['arq'], e.get('dur')) for e in efeitos]
