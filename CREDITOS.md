# Créditos — Gera Sonhos (o contador de histórias)

## Músicas de fundo (`musicas/`, desde a 1.28.0)

Todas gravadas de verdade, **só instrumentais** e em **domínio público**: doadas pelos autores ao acervo FreePD sob a
licença **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/). Podem ser usadas em qualquer lugar, inclusive
com fins comerciais, sem pedir licença e sem obrigação de crédito; o crédito fica aqui e no app como cortesia.

Origem: o site freepd.com fechou; os arquivos vieram da cópia pública github.com/0lhi/FreePD (com o arquivo `LICENSE`
da CC0), a mesma fonte das músicas da Bagunçolândia (repositório `kids`), baixadas em 05/Nov/2026.
Única alteração: conversão para MP3 (96 kbps; as da hora da história, 64 kbps), sem a capa embutida e com o volume
igualado entre as faixas (loudnorm, -16 LUFS).

| Arquivo | Música | Autor | Pasta no FreePD | Momento no app |
|---|---|---|---|---|
| `happy-whistling-ukulele.mp3` | Happy Whistling Ukulele | Rafael Krux | Upbeat | abertura |
| `ukulele-song.mp3` | Ukulele Song | Rafael Krux | Upbeat | abertura |
| `funshine.mp3` | Funshine | Kevin MacLeod | Upbeat | abertura |
| `spring-chicken.mp3` | Spring Chicken | Bryan Teoh | Comedy | escolher a história |
| `my-giant-bunny-friend.mp3` | My Giant Bunny Friend | Bryan Teoh | Comedy | escolher a história |
| `inventing-flight.mp3` | Inventing Flight | Bryan Teoh | Upbeat | escolher a história |
| `slice-of-life.mp3` | Slice of Life | Bryan Teoh | Scoring | escolher a história |
| `city-sunshine.mp3` | City Sunshine | Kevin MacLeod | Upbeat | escolher a história |
| `kalimba-relaxation-music.mp3` | Kalimba Relaxation Music | Kevin MacLeod | Miscellaneous | história |
| `lovely-piano-song.mp3` | Lovely Piano Song | autor não informado no arquivo | Romance | história |
| `shining-stars.mp3` | Shining Stars | autor não informado no arquivo | Romance | história |
| `infinite-peace.mp3` | Infinite Peace | Kevin MacLeod | Miscellaneous | história |

Como foram escolhidas (sem ouvir, por medida): animadas e claras na abertura (muitos ataques por segundo, som brilhante),
médias para escolher a história e, para a hora da história, as de poucos ataques por segundo e som mais escuro
(kalimba e piano), para ficar por baixo da voz sem disputar com ela.

## História em faixas "O barulho no quintal" (`faixas/h_barulho_no_quintal/`, desde a 1.31.0)

Tudo aberto e gratuito. Nada veio da ElevenLabs.

| Peça | O que é | Autor | Licença | Onde |
|---|---|---|---|---|
| Vozes | Kokoro-82M, vozes `pf_dora`, `pm_alex`, `pm_santa` (a Lia e o Tito são vozes de adulto com o tom levantado) | hexgrad | Apache 2.0 | huggingface.co/hexgrad/Kokoro-82M (arquivos ONNX: onnx-community/Kokoro-82M-v1.0-ONNX) |
| Tempo das palavras e conferência | Whisper "small", pelo faster-whisper | OpenAI / SYSTRAN | MIT | github.com/SYSTRAN/faster-whisper |
| Música | "Shining Stars" (a mesma de `musicas/shining-stars.mp3`, no volume da mistura) | ver a lista acima | domínio público (CC0), FreePD | ver acima |
| Grilos | "Outdoors_Night_CloseCrickets.wav" | MrFossy | Creative Commons 0 | freesound.org/people/MrFossy/sounds/521844/ |
| Porta | "Gentle Door Close.wav" | monochromerose0 | Creative Commons 0 | freesound.org/people/monochromerose0/sounds/619695/ |
| Motor | "CarArriveAndStop.wav" (um carro MG-B chegando no cascalho e desligando; não é caminhonete) | jmdh | Creative Commons 0 | freesound.org/people/jmdh/sounds/136536/ |
| Passos | "walk_indoor_barefoot.mp3" | dragonmin | Creative Commons 0 | freesound.org/people/dragonmin/sounds/554592/ |
| Capa | desenho vetorial feito em código (sem IA de imagem) | equipe | do próprio projeto | — |

A licença de cada efeito foi lida na página do próprio som em 24/12/2026. A receita de produção está em
`docs/piloto-faixas/`.

## Histórias comuns gravadas com a voz gratuita (piloto de três, desde a 1.32.4)

"A Nuvem que Dormiu no Quintal" (`faixas/h_seed_nuvem/`), "O Mistério dos Biscoitos que Sumiam"
(`faixas/h_seed_biscoitos/`) e "O Rio do Regador e a Teia da Sombra" (`faixas/h_26_o-rio-do-regador-e-a-teia-da/`).
Tudo aberto e gratuito. Nada veio da ElevenLabs.

| Peça | O que é | Autor | Licença | Onde |
|---|---|---|---|---|
| Vozes | Kokoro-82M, vozes `pf_dora`, `pm_alex`, `pm_santa`; os personagens se separam pelo tom e pela velocidade | hexgrad | Apache 2.0 | huggingface.co/hexgrad/Kokoro-82M (arquivos ONNX: onnx-community/Kokoro-82M-v1.0-ONNX) |
| Tempo das palavras e conferência | Whisper "small", pelo faster-whisper | OpenAI / SYSTRAN | MIT | github.com/SYSTRAN/faster-whisper |
| Música | "Lovely Piano Song" (Nuvem), "Kalimba Relaxation Music" (Biscoitos), "Shining Stars" (Rio): os próprios arquivos de `musicas/`, sem cópia | ver a lista acima | domínio público (CC0), FreePD | ver acima |
| Efeitos | os sons do próprio app (vento, grilos, chuva, água, passarinhos, magia, passos, coração), feitos em código no `app.js` e gravados | equipe | do próprio projeto | — |
| Capa | sem capa | — | — | — |

A receita de produção está em `docs/esteira-faixas/voz-gratuita/`.

## Amostra da voz premium

`amostra-voz-premium.wav`: gravada pelo dono do projeto com a voz configurada no RootifyONE.
