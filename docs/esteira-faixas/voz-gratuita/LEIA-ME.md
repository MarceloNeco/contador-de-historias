# História comum do acervo gravada com a voz gratuita

Scripts que gravam uma **história comum do acervo público** (`historias.json`) com as vozes abertas do Kokoro e a
entregam como história em faixas (`faixas/<id>/`), sem custo de voz e sem nada da ElevenLabs. Feitos em 26/Dez/2026
para o piloto de três histórias (v1.32.4). Não é código do app e nada daqui é carregado pelo site.

Só entram aqui histórias que **já estão** no acervo público. Nada das histórias do dono (as do Drive) passa por aqui.

## Ordem dos passos

| Passo | Script | O que faz |
|---|---|---|
| 1 | `segmentar.py` | parte o texto em pedaços (narração, fala, marcador `[som:x]`); cada pedaço é um trecho exato do texto. Mostra as falas numeradas |
| 2 | `elenco.json` (à mão) | diz quem fala cada fala, a voz de cada papel e a música da história |
| 3 | `gravar.py` | grava cada pedaço com o Kokoro, muda o tom do personagem e confere com o Whisper (nota "conferido" e tempo de cada palavra) |
| 4 | `gravar_efeitos.js` | grava os sons do próprio app (módulo `Som` do `app.js`), uma vez cada, num navegador de teste |
| 5 | `montar.py` | monta `vozes.mp3`, `efeitos.mp3` e `partitura.json` (formato `partitura/1`) |
| 6 | `conferir_final.py` | confere o arquivo final: corta cada fala do `vozes.mp3` pelo tempo da partitura e manda o Whisper ouvir; mede o silêncio entre as falas e os efeitos dentro e fora das janelas |
| 7 | (à mão) | copiar a pasta para `faixas/<id>/` e pôr `"faixas": "faixas/<id>/"` na história em `historias.json` |

```
python3 -I segmentar.py historias.json h_seed_nuvem pedacos.json
python3 gravar.py pedacos.json elenco.json nuvem <pasta do Kokoro> gravado/
node gravar_efeitos.js <raiz do app> efeitos/ vento noite chuva magia
for f in efeitos/*.webm; do ffmpeg -y -i $f -ar 44100 -ac 1 ${f%.webm}.wav; done
python3 -I montar.py gravado/gravado.json elenco.json nuvem efeitos/ faixas/h_seed_nuvem
python3 conferir_final.py faixas/h_seed_nuvem gravado/gravado.json
```

Precisa de: `ffmpeg` com `rubberband`, `pip install kokoro-onnx soundfile faster-whisper`, Playwright; na pasta do
Kokoro, `model.onnx` e `pf_dora.bin`, `pm_alex.bin`, `pm_santa.bin` (onnx-community/Kokoro-82M-v1.0-ONNX).

## Decisões

- **Sem cópia da música.** A partitura aponta para um arquivo da pasta `musicas/` do app, em repetição. A história
  não pesa nada a mais por causa da música, e o tocador abaixa a música quando alguém fala.
- **Sem capa** (`"capa": false`): a tela bloqueada mostra o ícone do app.
- **Os efeitos são os do próprio app.** A história comum toca sons feitos em código a cada `[som:x]`. Para a versão
  gravada não perder isso, os mesmos sons são gravados uma vez e postos no ponto do marcador. Ambiente (chuva, vento,
  água, passarinhos, fogueira, grilos) toca o tempo dele ou até outro ambiente entrar ou o `[som:fim]`.
- **O texto mostrado é o da história, sem tirar nem pôr.** O que é dito só difere em palavra toda em maiúsculas
  (seria soletrada) e letra repetida mais de três vezes.
- **Volume medido**, nunca "no olho": cada fala a −21 dB de média, sem passar de −3 dB de pico; ambiente a −40 dB.
- **Arquivos pequenos**: a voz do Kokoro nasce em 24 kHz, então os MP3 saem em 24 kHz, mono, taxa fixa (vozes
  48 kbps, efeitos 32 kbps). Taxa fixa para o pulo de ponto cair no lugar. Medido: perto de 0,6 MB por minuto de história.

## O que se aprendeu

- **O sopro no fim da frase.** A voz do Kokoro termina algumas frases com um chiado só de agudos (medido: quase toda
  a energia acima de 4 kHz nos últimos 0,1 s), que soa como um "s": "Pingo, pingo, pingo no telhado" saía "telhados".
  O `gravar.py` corta esse sopro (`aparar`). **A primeira versão do corte errou**: tirava também vogal fraca do fim e
  comeu a última sílaba de umas vinte frases ("testa" virou "tes"); quem achou foi a revisão independente, comparando
  a nota do conferente antes e depois. Regras que ficaram: só sai o trecho final em que quase tudo é agudo; no máximo
  0,18 s; o arquivo cru fica guardado (`pNNN.cru.wav`); e o corte só vale se a nota do conferente não cair.
- **Frase muito curta sai pior.** Uma ou duas palavras soltas ("Entrem!", "Socorro!") o Kokoro diz com menos clareza
  do que a mesma palavra dentro de uma frase. Não há conserto simples: a fala é de outro personagem e não dá para
  gravar junto com a narração do lado.

- O conferente (Whisper) erra em fala curtinha e em onomatopeia ("Fim.", "Atchim!", "Có có có"): nota baixa nesses
  casos não quer dizer fala ruim. Nota baixa em frase comprida, sim.
- As três vozes do Kokoro em português têm o final nasal marcado ("vem", "fim", "bom"). É da voz.
- Ninguém ouve o áudio antes do dono: a conferência é só do texto e do volume.
