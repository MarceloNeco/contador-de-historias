"""Corta um LOTE (várias falas numa geração só) em uma fala por arquivo.

Uso: python3 cortar.py lote.mp3 lote.json pasta_saida [modelo_whisper=small]
  lote.json = um item de lotes.json (campo "falas": lista com "cap", "i", "texto").

Como: o Whisper ouve o lote inteiro SEM ver o roteiro e devolve o tempo de cada palavra; as palavras do roteiro
são alinhadas com as ouvidas; a fronteira entre duas falas vai para o meio do maior silêncio entre a última palavra
de uma e a primeira da outra. Cada fala sai aparada (sobra de 0,12 s) em WAV, com a nota "conferido"
(0 a 1: quanto do roteiro foi ouvido igual) e o tempo de cada palavra.
Saída: pasta_saida/c<cap>_f<i>.wav e pasta_saida/<id do lote>.corte.json."""
import sys, json, re, unicodedata, difflib, subprocess, os
import numpy as np

def n(t):
    t = unicodedata.normalize('NFD', t.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in t if unicodedata.category(c) != 'Mn'))

def silencios(arq, db=-38, d=0.18):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', arq, '-af', f'silencedetect=noise={db}dB:d={d}', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    ini = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', r)]
    fim = [float(x) for x in re.findall(r'silence_end: (-?[\d.]+)', r)]
    return list(zip(ini, fim))

def main(arq, arq_lote, saida, modelo='small'):
    from faster_whisper import WhisperModel
    lote = json.load(open(arq_lote, encoding='utf-8')); falas = lote['falas']
    os.makedirs(saida, exist_ok=True)
    bruto = subprocess.run(['ffmpeg', '-v', 'error', '-i', arq, '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True).stdout
    som = np.frombuffer(bruto, dtype=np.int16).astype(np.float32) / 32768; total = len(som) / 16000
    m = WhisperModel(modelo, device='cpu', compute_type='int8')
    segs, _ = m.transcribe(som, language='pt', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    ws = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words if n(w.word)]
    # roteiro em palavras, lembrando de que fala é cada uma
    rot = [(n(p), k, p) for k, f in enumerate(falas) for p in f['texto'].split() if n(p)]
    sm = difflib.SequenceMatcher(None, [x[0] for x in rot], [n(w[0]) for w in ws], autojunk=False)
    par = [None] * len(rot)
    for a, b, k in sm.get_matching_blocks():
        for i in range(k): par[a + i] = b + i
    sil = silencios(arq)
    # primeira e última palavra ouvida de cada fala
    faixa = []
    for k in range(len(falas)):
        idx = [par[i] for i, x in enumerate(rot) if x[1] == k and par[i] is not None]
        faixa.append((ws[min(idx)][1], ws[max(idx)][2]) if idx else None)
    # fala curta que o reconhecedor não ouviu (uma palavra, um grito): fica com a "ilha" de som que sobra
    # entre a vizinha de antes e a de depois
    for k in range(len(falas)):
        if faixa[k]: continue
        a = next((faixa[j][1] for j in range(k - 1, -1, -1) if faixa[j]), 0.0)
        b = next((faixa[j][0] for j in range(k + 1, len(falas)) if faixa[j]), total)
        bordas = [a] + [x for i, f in sil if f > a and i < b for x in (max(i, a), min(f, b))] + [b]
        ilhas = [(bordas[j], bordas[j + 1]) for j in range(0, len(bordas) - 1, 2) if bordas[j + 1] - bordas[j] >= 0.15]
        if ilhas: faixa[k] = (ilhas[0][0] + 0.02, ilhas[-1][1] - 0.02)
    # fronteiras
    cortes = [0.0]
    for k in range(len(falas) - 1):
        a = next((faixa[j][1] for j in range(k, -1, -1) if faixa[j]), 0.0)
        b = next((faixa[j][0] for j in range(k + 1, len(falas)) if faixa[j]), total)
        # cada fronteira usa um silêncio DEPOIS do da fronteira anterior (o reconhecedor erra o tempo de palavra solta)
        livres = [(i, f) for i, f in sil if i > cortes[-1] + 0.05 and f < total]
        cand = [(min(f, b + 0.3) - max(i, a - 0.3), (i + f) / 2) for i, f in livres if f > a - 0.3 and i < b + 0.3]
        perto = [(abs((i + f) / 2 - (a + b) / 2), (i + f) / 2) for i, f in livres if abs((i + f) / 2 - (a + b) / 2) < 1.5]
        cortes.append(max(cand)[1] if cand else min(perto)[1] if perto else max((a + b) / 2, cortes[-1] + 0.05))
    cortes.append(total)
    out = []
    for k, f in enumerate(falas):
        ini, fim = cortes[k], cortes[k + 1]
        # apara o silêncio das pontas, deixando uma sobra
        for i, e in sil:
            if i <= ini + 0.02 and e > ini: ini = max(ini, min(e, fim) - 0.12)
            if e >= fim - 0.02 and i < fim: fim = min(fim, max(i, ini) + 0.12)
        nome = f"c{f['cap']:02d}_f{f['i']:03d}"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{ini:.3f}', '-to', f'{fim:.3f}', '-i', arq, '-ar', '44100', '-ac', '1',
                        f'{saida}/{nome}.wav'], check=True)
        meus = [i for i, x in enumerate(rot) if x[1] == k]
        achadas = sum(1 for i in meus if par[i] is not None)
        ouvidas = [w for w in ws if w[1] >= cortes[k] - 0.05 and w[2] <= cortes[k + 1] + 0.05]
        igual = difflib.SequenceMatcher(None, [rot[i][0] for i in meus], [n(w[0]) for w in ouvidas], autojunk=False).ratio()
        pal = [[rot[i][2], round(ws[par[i]][1] - ini, 2), round(ws[par[i]][2] - ini, 2)] if par[i] is not None else [rot[i][2], None, None] for i in meus]
        out.append({'arq': nome, 'cap': f['cap'], 'i': f['i'], 'dur': round(fim - ini, 2), 'conferido': round(igual, 2),
                    'achadas': f'{achadas}/{len(meus)}', 'ouvido': ' '.join(w[0] for w in ouvidas), 'palavras': pal})
        print(nome, f'{fim - ini:6.2f}s', f'conferido {igual:.2f}', '' if igual >= 0.8 else '  <-- OUVIR: ' + ' '.join(w[0] for w in ouvidas)[:80])
    json.dump(out, open(f"{saida}/{lote['id']}.corte.json", 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main(*sys.argv[1:5])
