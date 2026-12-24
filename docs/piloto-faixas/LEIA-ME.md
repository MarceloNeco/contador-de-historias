# Piloto da história em faixas: a receita

Esta pasta guarda **como o piloto B foi feito**, para a fatia 4 (ferramenta de produção) não começar do zero. Não é
código do app e nada daqui é carregado pelo site. Os áudios do piloto não estão no repositório: ficam na página privada
do dono até ele dizer "aprovado".

- Piloto A (vozes da ElevenLabs, 23/12/2026): https://claude.ai/artifact/2B7sD2YzzMbSWtzNMou4Sc
- Piloto B (vozes abertas, 24/12/2026): https://claude.ai/artifact/7A1RrWEy1VnE21fBTP6vem

As duas páginas são privadas do Marcelo. Mesma cena ("O barulho no quintal", nomes inventados: Tito e Lia).

## O que cada arquivo faz

| Arquivo | Para quê |
|---|---|
| `falas.json` | o roteiro: uma linha por fala, com a voz e a velocidade |
| `falar.py` | gera cada fala com o Kokoro (roda só no processador, sem placa de vídeo) |
| `tom.py` | mede a altura (Hz) de cada fala, para conferir se os personagens ficaram distintos |
| `ouvir.py` | o Whisper ouve cada fala sem ver o roteiro: diz se bateu e devolve o tempo de cada palavra |
| `tem_fala.py` | confere que um efeito baixado não tem voz humana escondida |
| `partitura-b.py` | monta a partitura: o tempo de cada fala sai da duração medida, com as pausas do roteiro |
| `montar.py` | mistura as três faixas (vozes, efeitos, música), com volume medido e a música abaixando na fala |
| `palavras.py` | grava na partitura o tempo de cada palavra (campo `palavras`, por fala) |
| `fazer.sh` | a ordem dos passos, do roteiro às três faixas |
| `partitura-piloto-b.json` | a partitura que saiu (formato de piloto, `partitura/0-piloto`) |
| `CREDITOS.md` | de onde veio cada som e a licença |

## Como preparar o Kokoro (uma vez)

```
python3 -m venv K/venv && K/venv/bin/pip install kokoro-onnx soundfile faster-whisper
# em K/: model.onnx e as vozes pf_dora.bin, pm_alex.bin, pm_santa.bin, de
# https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX (pastas onnx/ e voices/)
```

## O que se aprendeu (medido, não ouvido)

- As 11 falas levam segundos para gerar, no processador comum.
- Altura medida das vozes (Hz): narrador 131, mamãe 184, papai 140, Lia 254, Tito 211. No piloto A (ElevenLabs):
  narrador 156, mamãe 230, papai 175, Lia 261, Tito 219. Ou seja, dá para separar os personagens pela altura; se soa
  natural, só o ouvido do dono diz.
- Conferência das palavras: 9 das 11 falas idênticas ao roteiro. As duas diferenças ("Ah" ouvido como "A"; "riram"
  ouvido como "hiram") são do reconhecedor, não erro de leitura.
- No piloto A o mesmo reconhecedor ouviu "o título ouviu" no lugar de "o Tito ouviu" e "parceio" no lugar de "passeio":
  vale o dono prestar atenção nessas duas falas.
- Faltam nas vozes abertas: criança de verdade, idoso, sussurro e riso. "Baixinho" aqui é só volume menor.

## Limites conhecidos

- `fazer.sh` é o registro do que foi rodado, com os cortes dos efeitos escritos à mão para esta cena.
- O campo `palavras` ainda não existe no formato `partitura/1` do app: entra na ficha quando o dono aprovar o texto
  acendendo palavra por palavra.
