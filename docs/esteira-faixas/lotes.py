"""Do roteiro para os LOTES de geração de voz (um pedido à ElevenLabs por lote, uma tomada só).

Uso: python3 -I lotes.py roteiro.json lotes.json [max_caracteres=2500] [capítulos, ex.: 0-3]

- narrador: um lote por capítulo, partido em pedaços parecidos de até uns max_caracteres;
- cada outro personagem: um lote só com todas as falas dele no livro (são poucas; serve também de lote
  pequeno para medir o crédito por caractere de cada voz).
Cada lote guarda: id, voice_id, o texto a mandar (falas separadas por linha em branco; a direção entre colchetes,
quando há, vai na frente da fala) e a lista de falas (capítulo, índice no capítulo, texto) para o corte."""
import sys, json
r = json.load(open(sys.argv[1], encoding='utf-8')); MAX = int(sys.argv[3]) if len(sys.argv) > 3 else 2500
CAPS = sys.argv[4] if len(sys.argv) > 4 else None     # ex.: "0-3" = só estes capítulos (produção em partes)
if CAPS:
    de, ate = (int(x) for x in CAPS.split('-'))
    r['capitulos'] = [c for c in r['capitulos'] if de <= c['n'] <= ate]
lotes = []
def fecha(id_, quem, itens):
    txt = '\n\n'.join(((f['jeito'] + ' ') if f.get('jeito') else '') + f['texto'] for f in itens)
    lotes.append({'id': id_, 'quem': quem, 'voice_id': r['vozes'][quem]['voice_id'], 'voz': r['vozes'][quem]['voz'],
                  'caracteres': len(txt), 'texto': txt, 'falas': [{'cap': f['cap'], 'i': f['i'], 'texto': f['texto']} for f in itens]})
todas = [dict(f, cap=c['n'], i=i) for c in r['capitulos'] for i, f in enumerate(c['falas'])]
for c in r['capitulos']:
    parte, itens, tam = 1, [], 0
    doc = [f for f in todas if f['cap'] == c['n'] and f['quem'] == 'narrador']
    soma = sum(len(f['texto']) + 2 for f in doc); alvo = soma / max(1, -(-soma // MAX))   # pedaços de tamanho parecido
    for f in doc:
        if itens and tam + len(f['texto']) / 2 > alvo:
            fecha(f"c{c['n']:02d}_narrador_{parte}", 'narrador', itens); parte, itens, tam = parte + 1, [], 0
        itens.append(f); tam += len(f['texto']) + 2
    if itens: fecha(f"c{c['n']:02d}_narrador_{parte}", 'narrador', itens)
for q in r['vozes']:
    if q == 'narrador': continue
    itens = [f for f in todas if f['quem'] == q]
    if itens: fecha((f'c{CAPS}_{q}' if CAPS else f'livro_{q}'), q, itens)
json.dump(lotes, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for l in lotes: print(l['id'], l['caracteres'], 'caracteres,', len(l['falas']), 'falas')
print('total', sum(l['caracteres'] for l in lotes), 'caracteres em', len(lotes), 'lotes')
