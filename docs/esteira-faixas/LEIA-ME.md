# Esteira de história em faixas (página particular, vozes da ElevenLabs)

Scripts **genéricos** usados para produzir, em página particular do dono, as histórias dele em três faixas (vozes,
efeitos, música). Aqui **não há** texto, áudio, capa nem partitura de história nenhuma (RN-14 e decisão do dono de
24/Dez/2026): só as ferramentas. Não é código do app e nada daqui é carregado pelo site.

Feitos em 24/Dez/2026, na produção de uma história de 8 capítulos. Receita anterior (vozes abertas): `docs/piloto-faixas/`.
História comum do acervo público gravada com a voz gratuita (26/Dez/2026): `voz-gratuita/`.

## Ordem dos passos

| Passo | Script | O que faz |
|---|---|---|
| 1 | `extrai_docx.py` | tira os parágrafos de um `.docx` (um por linha) |
| 2 | `roteiro.py` | parte o texto em capítulos e falas (parágrafo de travessão alterna fala e narração); quem fala é dito à mão num `config.json`; **confere que o roteiro remontado é idêntico ao texto** |
| 3 | `pagina_sem_audio.py` | escreve a lista de capítulos e uma partitura "sem áudio" por capítulo, para a página já sair com o texto e o aviso "vozes a caminho" |
| 4 | `lotes.py` | junta as falas em **lotes** (um pedido de voz por lote): narrador por capítulo; cada personagem num lote só |
| 5 | (pedido de voz, feito pelo assistente) | um lote = uma geração, **uma tomada**; baixar pelo `preview_url` de `creative_get_generations` |
| 6 | `cortar.py` | corta o lote em uma fala por arquivo: o Whisper ouve sem ver o roteiro, as palavras são alinhadas e o corte cai no silêncio; dá a nota "conferido" e o tempo de cada palavra |
| 7 | `capitulo.py` | monta o capítulo: tempo de cada fala, efeitos na hora da palavra certa, música em repetição que abaixa com a voz; escreve `partitura.json` e os três MP3 |
| 8 | `testar_pagina.js` | abre a página num navegador de teste e passa por todos os capítulos (`node testar_pagina.js <endereço> <foto.png>`) |
| 5 a 6, sem custo | `falar_kokoro.py` | no lugar dos passos 5 e 6: gera cada fala com as vozes abertas do Kokoro (três vozes; os personagens se separam pelo tom), confere com o Whisper e grava o mesmo `*.corte.json` |
| 9 | `para_app.py` | converte os capítulos para o formato do app (`partitura/1`) e escreve o `acervo-entrada.json` da pasta particular |
| — | `tem_fala.py` | confere que um efeito baixado não tem fala escondida |

Precisa de: `ffmpeg`, `pip install faster-whisper` (modelo `small`, roda no processador), Playwright para o teste.

## O `config.json` do roteiro (fica fora do repositório)

```
{"livro": "...", "abertura": "Abertura", "capitulo": "^CAPÍTULO \\d+", "rodape": "^Documento elaborado em",
 "vozes": {"narrador": {"nome": "Narrador", "voz": "nome na ElevenLabs", "voice_id": "..."}, "...": {}},
 "falas": {"1": ["personagem do 1º parágrafo de fala", "do 2º"], "2": []},
 "jeito": {"1:1": "[shouting]"}}
```

O `plano.json` do `capitulo.py` está descrito no começo do próprio script.

## O que se aprendeu

- Fala de uma palavra só ("Mas...") o reconhecedor às vezes não ouve e erra o tempo dela. O `cortar.py` trata isso
  de dois jeitos: cada fronteira usa um silêncio depois do da fronteira anterior, e a fala não ouvida fica com a
  "ilha" de som entre as vizinhas. Testado num lote de 23 falas: todas saíram com a duração certa.
- Falas com nota "conferido" abaixo de 0,8 entram na lista "para o dono ouvir primeiro".
- O volume é sempre medido (`volumedetect`), nunca ajustado "no olho"; ninguém ouve o áudio antes do dono.
- Efeitos: prévias em MP3 do Freesound, só licença Creative Commons 0, licença lida na página de cada som.
- Antes de gastar: conferir o saldo da ElevenLabs e medir o crédito por caractere de cada voz num lote pequeno.
- Com as vozes abertas (Kokoro), o reconhecedor erra quase só nos nomes próprios estrangeiros e em falas de duas
  palavras ("disse Fulano."); essas ficam na lista para o dono ouvir. Uns 3 minutos de máquina por capítulo.
