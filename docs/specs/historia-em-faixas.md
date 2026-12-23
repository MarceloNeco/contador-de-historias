# Ficha: história em faixas

Origem: quadro de projeto `docs/quadro-de-projeto/` (páginas 0, B, C e 2), pedido do Marcelo em 23/12/2026. O Marcelo
respondeu a entrevista em 23/12 e disse "pode andar adiante, depois eu ouço": a fatia 1 foi construída antes de ele
ouvir o piloto; o que ele pedir depois entra no histórico desta ficha.

## Para que serve
Tocar uma história como uma produção: vozes, efeitos sonoros e música ao mesmo tempo, comandados por uma partitura no
tempo, com o texto acompanhando e a capa.

## Fatia 1: o app toca uma história em faixas
Fora desta fatia: capa nos cartões do acervo; "prévia" (história escondida até o Marcelo aprovar); ferramenta de
produção; partitura desenhada na tela; volume por faixa na tela da história; botão "próximo capítulo" no fim.

### Regras de negócio
- RN-1 Uma história do acervo é "em faixas" quando tem o campo `faixas` (a pasta). 🟢 `app.js`, `Leitor.abrirFaixas`.
- RN-2 A partitura só vale se o `formato` é `partitura/1`, o `id` é o da história, a duração é maior que zero e toda fala
  tem começo antes do fim e um papel que está na lista de vozes. Senão, a história abre no leitor comum. 🟢 `faixas.js`,
  `validar`.
- RN-3 A faixa de vozes manda no tempo. A de efeitos se acerta por ela quando sai do passo mais de 0,15 s. 🟢 `faixas.js`.
- RN-4 A música abaixa para 45% enquanto alguém fala e volta entre as falas. Pode ser um arquivo da pasta ou da pasta
  `musicas/` do app, e pode repetir. 🟢 `faixas.js`.
- RN-5 Os ajustes do app valem: "Efeitos durante a leitura" desligado emudece a faixa de efeitos; "Música de fundo"
  desligada emudece a música da história; os volumes de fábrica (35 e 60) tocam as faixas como foram produzidas; o
  máximo é 1,5 vez. As vozes tocam sempre. 🟢 `app.js`, `Leitor.abrirFaixas`.
- RN-6 Na história em faixas, a música de fundo do app (módulo `Musica`) fica calada. 🟢 `app.js`, `Musica.modoAgora`.
- RN-7 O texto aparece por falas, com o nome de quem fala (e o jeito, quando há), e os efeitos aparecem no ponto em que
  entram. A fala e o efeito do momento ficam marcados (se "Destacar a frase sendo lida" estiver ligado). 🟢 `faixas.js`.
- RN-8 ⏮ e ⏭ vão para a fala anterior e a próxima; tocar numa fala leva para ela. 🟢 `faixas.js`, `passo`.
- RN-9 Passou da metade, conta uma leitura. No fim: marca como lida, zera o ponto de retomada e a música do app fica
  quieta (hora de dormir). 🟢 `app.js`.
- RN-10 Fechar ou pausar guarda o ponto (`posFaixas`, em segundos, só no aparelho); ao abrir de novo, o app avisa onde
  parou e o play continua dali. 🟢 `app.js`.
- RN-11 Se a faixa de vozes não tocar (sem internet e fora da gaveta), o app volta ao leitor comum e avisa. Se só os
  efeitos ou a música faltarem, a história toca sem eles. 🟢 `app.js` e `faixas.js`.
- RN-12 Os MP3 das pastas de faixas ficam guardados no aparelho depois de tocados (mesma gaveta das músicas). 🟢 `sw.js`.
- RN-13 Ao juntar o acervo, a história que já está no aparelho recebe `faixas` e `capa` quando o acervo traz. 🟢 `app.js`,
  `mesclar`.
- RN-14 Nada gerado na ElevenLabs entra no app sem a aprovação dela por escrito (política de uso, item 1, 09/10/2026).
  🔴 depende do Marcelo (pergunta 3 do quadro, página C).

### Critérios de aceite

| # | Dado / Quando / Então | Teste (`teste/faixas.js`) |
|---|---|---|
| CA1 | Dado uma história com pasta de faixas válida, quando abro, então vejo as falas com o nome de quem fala, o efeito no lugar em que entra, a capa no alto, e não vejo o botão de baixar a voz | bloco 1 |
| CA2 | Quando toco no play, então vozes, efeitos e música tocam juntos, com efeitos e vozes a menos de 0,3 s um do outro | bloco 2 |
| CA3 | Enquanto toca, então a fala do momento fica marcada, entre duas falas nada fica marcado, e o efeito do momento fica marcado | bloco 2 |
| CA4 | Enquanto alguém fala, a música fica abaixo de 60%; entre as falas, volta acima de 85% | bloco 2 |
| CA5 | Dado "Efeitos durante a leitura" ou "Música de fundo" desligados, então a faixa correspondente fica muda e as vozes tocam; com os volumes de fábrica, efeitos em 1 e música perto de 1 | bloco 6 |
| CA6 | Na história em faixas, a música de fundo do app fica parada | bloco 2 |
| CA7 | Pausar para as três faixas; ⏭ vai para a próxima fala; ⏮ volta; tocar numa fala leva para ela | bloco 3 |
| CA8 | No fim: "fim da história", botão ▶, efeitos e música parados, história lida com uma leitura e sem ponto de retomada | bloco 5 |
| CA9 | Fechar no meio para tudo, guarda o ponto, e ao abrir de novo o app avisa onde parou e continua dali | bloco 4 |
| CA10 | Dado uma pasta que não existe, ou a partitura de outra história, então a história abre no leitor comum, lê com a voz do aparelho e não dá erro | bloco 7 |
| CA11 | Dado que ouvi a história uma vez com internet, quando fico sem internet, então ela abre em faixas e toca | bloco 9 |
| CA12 | História sem pasta de faixas continua igual | `teste/caracterizacao.js` (base sem mudança no leitor) |
| CA13 | Dado uma história que já está no aparelho sem faixas, quando o acervo traz a mesma história com faixas e capa, então ela recebe os dois campos, sem repetir | bloco 8 |

### Dados
`historias.json` (campos `faixas` e `capa`) e `faixas/<id da história>/` (`partitura.json`, `vozes.mp3`, `efeitos.mp3`,
música, `capa.jpg`): formato na página C do quadro. No aparelho: `posFaixas` na história.

### Segurança e LGPD
Sem dado de pessoa: arquivos públicos, personagens inventados (regra do acervo). Nenhuma chave. Os arquivos vêm do
próprio site (a CSP não muda).

### Definição de pronto (pontos aplicáveis)
Manual: `ARQUITETURA.md` e esta ficha. AssistONE: não aplicável hoje (o Kids e o Contador não têm AssistONE, decisão de
16/11/2026). Novidades: linha no `HISTORICO`. Termos, comunicações: não aplicável hoje (nada muda para a pessoa).
RootifyONE: nenhum interruptor novo. ArchONE: nenhuma chamada nova para fora. EaglePlanONE: épico registrado na passagem.
Retrocompatibilidade: CA12 e CA13. Segurança e LGPD: acima. Qualidade verificável: `teste/faixas.js`. Registro:
`PENDENCIAS.md`, passagem no `frentes`.

### Lacunas e perguntas
As 5 perguntas do quadro (páginas B e C). A sincronia das três faixas no iPhone não foi medida (só no Chromium).

### Histórico
- 23/12/2026, 1.30.0: fatia 1 (tocador, encaixe no leitor, gaveta do `sw.js`, `mesclar` com `faixas` e `capa`).
