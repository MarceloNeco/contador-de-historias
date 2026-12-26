"""Grava uma história COMUM do acervo com as vozes abertas e gratuitas do Kokoro (Apache 2.0): um arquivo por pedaço
(saída do segmentar.py), cada um conferido pelo Whisper, que também dá o tempo de cada palavra.

Uso: python3 gravar.py pedacos.json elenco.json <chave no elenco> pasta_kokoro pasta_saida
  elenco.json[chave] = {"vozes": {"<papel>": {"nome", "voz": "pm_santa", "vel": 0.9, "P": 0.9, "F": 0.96}},
                        "falas": [papel de cada fala, na ordem], "trocas": {"texto exato de um pedaço de narração": papel}}
  P muda a altura da voz; F muda o "tamanho" de quem fala (criança = maior que 1). O primeiro pedaço gravado é o título.
O que é DITO pode diferir do que é MOSTRADO só em dois casos: palavra toda em maiúsculas (seria lida letra a letra) e
letra repetida mais de três vezes ("TRIIIIIIM" vira "Triiim"). O texto mostrado não muda.
Cada pedaço fica em dois arquivos: pNNN.cru.wav (como a voz disse) e pNNN.wav (sem o sopro do fim, quando o corte
não piora a fala). Se o cru já existe na pasta de saída, ele não é gravado de novo: só aparado e conferido."""
import sys, json, re, os, subprocess, unicodedata, difflib
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel

def n(t):
    t = unicodedata.normalize('NFD', t.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in t if unicodedata.category(c) != 'Mn'))
def dito(t):
    t = re.sub(r'(\w)\1{3,}', lambda m: m.group(0)[:3], t, flags=re.I)
    def baixa(m):
        p = m.group(0); return p if len(p) < 2 else p[0] + p[1:].lower()
    t = re.sub(r'\b[A-ZÀ-Ý]{2,}\b', baixa, t)
    return re.sub(r'^\.\.\.\s*', '', t)

def aparar(cru, arq, texto):
    """Tira o sopro que a voz deixa no fim da frase (um chiado só de agudos, que soa como um "s": "gritou ela" vira
    "gritou elas"). Só quando a frase NÃO termina em som de chiado de verdade (s, z, x, r, f, ch). Tira só o trecho
    final em que quase tudo é agudo (e o silêncio depois dele): vogal fraca e pausa de consoante ficam. Nunca mais de
    0,18 s. Lê o arquivo cru e escreve uma cópia: o cru fica guardado. Devolve quantos segundos tirou (0 = cópia igual)."""
    x, taxa = sf.read(cru, dtype='float32'); N = int(taxa * 0.02); q = len(x) // N
    fim = re.sub(r'[^a-zà-ú]', '', texto.lower()); corte = len(x)
    if fim and fim[-1] not in 'szxrf' and not fim.endswith('ch') and q >= 8:
        fr = np.fft.rfftfreq(N, 1 / taxa); jan = np.hanning(N)
        E = [np.abs(np.fft.rfft(x[i * N:(i + 1) * N] * jan)) ** 2 for i in range(q)]
        grave = np.array([10 * np.log10(e[fr < 3500].sum() + 1e-12) for e in E]); agudo = np.array([10 * np.log10(e[fr > 4000].sum() + 1e-12) for e in E])
        pico = grave.max(); i = q - 1; chiado = 0
        while i > 0:
            if max(grave[i], agudo[i]) < pico - 45: i -= 1                                  # silêncio
            elif agudo[i] > grave[i] - 3 and grave[i] < pico - 10: i -= 1; chiado += 1    # só agudo: sopro
            else: break
        c = min(len(x), (i + 1) * N + int(taxa * 0.02))
        if chiado >= 2 and 0.05 <= (len(x) - c) / taxa <= 0.18: corte = c
    y = x[:corte].copy()
    if corte < len(x): d = int(taxa * 0.03); y[-d:] *= np.linspace(1, 0, d) ** 2
    sf.write(arq, y, taxa); return round((len(x) - corte) / taxa, 2)

def ouvir(arq, texto):
    """O Whisper ouve o arquivo sem ver o texto: devolve (duração, nota de 0 a 1, o que ouviu, tempo de cada palavra)."""
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', arq, '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True).stdout
    x = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768
    sg, _ = w.transcribe(x, language='pt', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    ws = [(p.word.strip(), p.start, p.end) for q in sg for p in q.words if n(p.word)]
    pal = [p for p in texto.split() if n(p)]
    sm = difflib.SequenceMatcher(None, [n(dito(p)) for p in pal], [n(p[0]) for p in ws], autojunk=False)
    par = [None] * len(pal)
    for a, b, t in sm.get_matching_blocks():
        for j in range(t): par[a + j] = b + j
    return (len(x) / 16000, sm.ratio(), ' '.join(p[0] for p in ws),
            [[round(ws[par[j]][1], 2), round(ws[par[j]][2], 2)] if par[j] is not None else None for j in range(len(pal))])

ped = json.load(open(sys.argv[1], encoding='utf-8')); el = json.load(open(sys.argv[2], encoding='utf-8'))[sys.argv[3]]
K, SAIDA = sys.argv[4], sys.argv[5]; os.makedirs(SAIDA, exist_ok=True)
vozes = el['vozes']; ordem = list(el['falas']); trocas = el.get('trocas', {})
segs = [{'p': -1, 'tipo': 'titulo', 'texto': ped['titulo']}] + ped['segs']
assert sum(1 for s in segs if s['tipo'] == 'fala') == len(ordem), 'o elenco tem de dizer quem fala cada fala'
assert all(any(s.get('texto') == t for s in segs) for t in trocas), 'troca que não existe no texto'
nomes = sorted({v['voz'] for v in vozes.values()})
np.savez(f'{K}/vozes.npz', **{v: np.fromfile(f'{K}/{v}.bin', dtype=np.float32).reshape(-1, 1, 256) for v in nomes})
k = Kokoro(f'{K}/model.onnx', f'{K}/vozes.npz'); w = WhisperModel('small', device='cpu', compute_type='int8')
out = []
for i, s in enumerate(segs):
    if s['tipo'] == 'som': out.append(dict(s)); continue
    quem = ordem.pop(0) if s['tipo'] == 'fala' else trocas.get(s['texto'], 'narrador')
    e = vozes[quem]; nome = f'p{i:03d}'; bruto = f'{SAIDA}/{nome}.bruto.wav'; arq = f'{SAIDA}/{nome}.wav'
    falado = dito(s['texto'])
    P, F = e.get('P', 1.0), e.get('F', 1.0); cru = f'{SAIDA}/{nome}.cru.wav'
    if not os.path.exists(cru):                       # já gravado numa rodada anterior: só apara e confere de novo
        som, taxa = k.create(falado, voice=e['voz'], speed=e.get('vel', 1.0), lang='pt-br')
        sf.write(bruto, som, taxa)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', bruto, '-af',
            f'asetrate={taxa}*{F},aresample={taxa},atempo={1 / F:.4f},rubberband=pitch={P / F:.4f}:formant=preserved,highpass=f=70,'
            'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,'
            'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse', '-ar', '44100', '-ac', '1', cru], check=True)
        os.remove(bruto)
    d, nota, ouvido, palavras = ouvir(cru, s['texto']); sopro = aparar(cru, arq, falado)
    if sopro:                                         # o corte só fica se a fala não ficar pior aos ouvidos do conferente
        d2, nota2, ouvido2, palavras2 = ouvir(arq, s['texto'])
        if nota2 < nota: sopro = 0.0; subprocess.run(['cp', cru, arq], check=True)
        else: d, nota, ouvido, palavras = d2, nota2, ouvido2, palavras2
    out.append({'p': s['p'], 'tipo': s['tipo'], 'quem': quem, 'texto': s['texto'], 'dito': falado, 'arq': nome, 'dur': round(d, 2), 'sopro': sopro,
                'conferido': round(nota, 2), 'ouvido': ouvido, 'palavras': palavras})
    print(nome, quem, f'{d:6.2f}s sopro -{sopro:.2f} conferido {nota:.2f}', '' if nota >= 0.8 else '  <-- OUVIR: "' + falado[:50] + '" ouvido "' + ouvido[:50] + '"', flush=True)
json.dump({'id': ped['id'], 'titulo': ped['titulo'], 'pedacos': out}, open(f'{SAIDA}/gravado.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
