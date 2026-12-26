# Ficha: história em faixas

Origem: quadro de projeto `docs/quadro-de-projeto/` (páginas 0, B, C e 2), pedido do Marcelo em 23/12/2026. O Marcelo
respondeu a entrevista em 23/12 e disse "pode andar adiante, depois eu ouço": a fatia 1 foi construída antes de ele
ouvir o piloto; o que ele pedir depois entra no histórico desta ficha.

## Para que serve
Tocar uma história como uma produção: vozes, efeitos sonoros e música ao mesmo tempo, comandados por uma partitura no
tempo, com o texto acompanhando e a capa.

## Fatia 1: o app toca uma história em faixas
Fora desta fatia: capa nos cartões do acervo; "prévia" (história escondida até o Marcelo aprovar); ferramenta de
produção; partitura desenhada na tela; volume por faixa na tela da história; teto da gaveta de sons no aparelho.

### Regras de negócio
- RN-1 Uma história do acervo é "em faixas" quando tem o campo `faixas` (a pasta). 🟢 `app.js`, `Leitor.abrirFaixas`.
- RN-2 A partitura só vale se o `formato` é `partitura/1`, o `id` é o da história, a duração é maior que zero e toda fala
  tem começo antes do fim e um papel que está na lista de vozes. Senão, a história abre no leitor comum. 🟢 `faixas.js`,
  `validar`.
- RN-3 A faixa de vozes manda no tempo e toca direto, fora do WebAudio (para não parar com a tela apagada). A de efeitos se
  acerta por ela quando sai do passo mais de 0,15 s, no máximo uma vez por segundo. Os três play saem dentro do toque da
  pessoa. 🟢 `faixas.js`.
- RN-4 A música abaixa enquanto alguém fala e volta entre as falas (quanto e como: RN-22, desde a 1.32.1; antes, 45%). Pode ser um arquivo da pasta ou da pasta
  `musicas/` do app, e pode repetir. 🟢 `faixas.js`.
- RN-5 Os ajustes do app valem: "Efeitos durante a leitura" desligado emudece a faixa de efeitos; "Música de fundo"
  desligada emudece a música da história; com os volumes de fábrica (35 e 60) os efeitos tocam como foram produzidos e a música fica no nível da RN-22; o
  máximo é 1,5 vez. As vozes tocam sempre. 🟢 `app.js`, `Leitor.abrirFaixas`.
- RN-6 Na história em faixas, a música de fundo do app (módulo `Musica`) fica calada. 🟢 `app.js`, `Musica.modoAgora`.
- RN-7 O texto aparece por falas, com o nome de quem fala (e o jeito, quando há), e os efeitos aparecem no ponto em que
  entram. A fala e o efeito do momento ficam marcados (se "Destacar a frase sendo lida" estiver ligado). 🟢 `faixas.js`.
- RN-8 ⏮ e ⏭ vão para a fala anterior e a próxima; tocar numa fala leva para ela. 🟢 `faixas.js`, `passo`.
- RN-9 Passou da metade, conta uma leitura (uma vez só: quem reabre uma história parada depois da metade não conta de
  novo). No fim: marca como lida, zera o ponto de retomada, oferece o próximo capítulo e a música do app fica quieta
  (hora de dormir). 🟢 `app.js`.
- RN-10 Fechar ou pausar guarda o ponto nos campos de sempre (`posFrase` = segundo em que parou, `frasesTotal` = duração):
  o "Continuar" do Início, o "parou em X%" e a conta seguem funcionando. Ao abrir de novo, o app avisa onde parou e o
  play continua dali. Se as faixas não abrirem, o leitor comum começa do início. 🟢 `app.js`, `pontoFaixas`.
- RN-11 Se a faixa de vozes não tocar (sem internet e fora da gaveta), o app volta ao leitor comum e avisa. Se só os
  efeitos ou a música faltarem, a história toca sem eles. 🟢 `app.js` e `faixas.js`.
- RN-12 Todo `.mp3` do site fica guardado inteiro no aparelho depois de tocado (gaveta das músicas) e, estando na gaveta,
  é entregue em pedaços (206), para dar para pular de fala. Fora da gaveta: a música do app sai tocando enquanto baixa
  (como sempre foi); a faixa de história vem direto da rede e a cópia é guardada por fora (baixa duas vezes na primeira
  vez); a partitura e a capa ficam na mesma gaveta, que não se apaga a cada versão
  (rede primeiro). 🟢 `sw.js`.
- RN-13 Ao juntar o acervo, a história que já está no aparelho recebe `faixas` e `capa` quando o acervo traz, e perde os
  dois quando o acervo deixa de trazer (retirada). 🟢 `app.js`, `mesclar`.
- RN-15 A pasta das faixas só vale se for um caminho do próprio site (sem endereço de fora, sem `..`). 🟢 `app.js`,
  `pastaDeFaixas`.
- RN-17 A partitura é esperada por 4 segundos no máximo; se a pessoa abrir outra história, fechar ou trocar de aba nesse
  meio-tempo, a história não abre sozinha. 🟢 `app.js`, `Leitor.abrir`.
- RN-18 No menu ⋯ da história em faixas não aparecem "Baixar a voz" nem "Pôr na fila de voz". 🟢 `app.js`.
- RN-16 "Velocidade" e "Tom" não valem na história em faixas; comando de voz e controles da tela bloqueada valem. 🟢 `app.js`.
- RN-19 Na tela bloqueada do celular, a história em faixas mostra a **capa dela** (quando a capa abriu; senão, o ícone
  do app), a **posição** na história, e aceita **pular para um ponto**. Ao sair da história em faixas, a tela bloqueada não guarda
  nada dela. A história comum fica como sempre (ícone do app quando toca um áudio; sem posição e sem pular). 🟢 `app.js`, `midia` (1.30.2, pedido do dono em 24/12/2026).
- RN-14 Nada gerado na ElevenLabs entra no app sem a aprovação dela por escrito (política de uso, item 1, 09/10/2026).
- RN-20 **Dois motores de voz na produção** (dono, 24/12/2026: "quero os dois, vai que eu fico sem crédito"): vozes
  abertas (receita em `docs/piloto-faixas/`) e ElevenLabs. O de vozes abertas vale já; o da ElevenLabs depende da RN-14.
  O crédito só é gasto ao produzir a história; depois de pronta, ela toca sem gastar nada. 🔴 a construir na fatia 4.
  **O padrão é o gratuito** (dono, 24/12/2026: "começa pela versão gratuita como default").
- RN-21 **Primeira história pública em faixas: "O barulho no quintal", com vozes abertas** (dono, 24/12/2026, depois de
  ouvir os dois pilotos). Pasta `faixas/h_barulho_no_quintal/`; a música é um arquivo da pasta, já no volume da mistura
  que o dono ouviu (o app abaixa enquanto alguém fala). O texto da história, usado pelo leitor comum e pela busca, traz
  todas as falas. Nada da ElevenLabs. 🟢 1.31.0 (conteúdo; nenhum código do app mudou).
  🔴 depende do Marcelo (pergunta 3 do quadro, página C).
- RN-25 **Histórias comuns do acervo gravadas com a voz gratuita: piloto de três** (dono, 26/12/2026: "pode gravar
  três histórias com a voz gratuita", para ouvir antes de decidir pelas 36). "A Nuvem que Dormiu no Quintal", "O
  Mistério dos Biscoitos que Sumiam" e "O Rio do Regador e a Teia da Sombra": as três só com personagens próprios (a
  pergunta sobre histórias com personagem de filme ou jogo, PENDENCIAS #57, segue aberta). Regras do conteúdo:
  (a) o texto mostrado é o da história, inteiro e na ordem; o narrador diz o título antes; (b) a música é um arquivo da
  pasta `musicas/` do app, em repetição, sem cópia na pasta da história; (c) sem capa (`"capa": false`): a tela
  bloqueada mostra o ícone do app; (d) os efeitos são os sons do próprio app, gravados e postos no ponto de cada
  marcador `[som:x]` do texto, para a versão gravada não perder o que a comum tem; (e) nada da ElevenLabs.
  Quem já tinha a história no aparelho e parou no meio: a gravação começa do início (o tocador só retoma um ponto
  guardado pela própria história em faixas, `pontoFaixas`). 🟢 1.32.4 (conteúdo; nenhum código do app mudou, só as
  Novidades da versão).
  Receita: `docs/esteira-faixas/voz-gratuita/`.
- RN-22 **Música abaixo da narração e sem cortes** (dono, 24/12/2026, depois de ouvir no app: "o volume da música está
  muito alto", "não quero mudanças súbitas"). 🟢 1.32.1, `faixas.js` e módulo `Musica` do `app.js`.
  (a) Nível: a música toca a 0,55 do arquivo (`NIVEL_MUSICA`) e a 0,35 disso, perto de 0,19, enquanto alguém fala
  (`ABAIXA`); onde não há fala (só efeitos ou silêncio) ela volta a 0,55. Desde a 1.32.2 isto é o Automático, e em
  cima dele entra o nivelamento medido; no Manual a música não abaixa na fala (RN-24).
  (b) Sem degrau: o abaixar e o subir em volta das falas têm constante de tempo de 0,35 s (`RESPIRA`; antes 0,12 s).
  (c) Entrada e saída: a música da história entra do zero, em uns 2 s no primeiro play (`ENTRADA`) e em menos de 1 s ao
  continuar depois de pausa ou de pular de ponto; ao pausar, sair da história, no fim e ao acabar o trecho dela, desce
  0,8 s (`SAIDA`) e só então para. As vozes e os efeitos param na hora.
  (d) Ao abrir uma história em faixas, a música de fundo do app desce em 1,5 s antes de parar (antes, meio segundo).
  (e) Na história há um controle "Volume da música" logo abaixo do botão 🎶, ligado ao mesmo ajuste das Configurações
  (`cfg.volMusica`; vale também na história comum); com a música desligada ele some. Desde a 1.32.2 ele só aparece
  e só vale no Manual, abaixo das três posições, que ficam sempre à vista (RN-24). No topo do app, um botão 🎶/🔇
  liga e desliga a música de fundo (abaixo de 346 px de largura não cabe e fica só no 👤 e nas Configurações).
  Sem WebAudio não há como descer nem subir aos poucos: a música entra e para na hora, como antes.
- RN-23 **Regra de produção das trilhas** (dono, 24/12/2026). 🔴 **Ainda não implementada no tocador**: vale para quem
  produz a faixa de música de cada história ou capítulo. (a) A música acompanha o sentimento de cada trecho: não é uma
  musiquinha feliz do começo ao fim; trecho tenso pede música tensa. (b) Toda troca de música é por transição suave,
  um cruzamento de uns 3 s, já gravado dentro da trilha de música do capítulo (o tocador toca um arquivo só de música
  por história). Nada de música que para de uma vez ou começa de uma vez. (c) A música nunca fica mais alta que a
  narração; pode subir um pouco onde não há voz, só efeitos (o tocador já faz essa parte: RN-22).

- RN-24 **Volume da música: Automático, Manual e Desligada** (dono, 24/12/2026: "queria que tivesse um modo
  automático, que equalizasse [...] de acordo se estava gente falando ou não. E no automático, quando tiver a narração,
  as vozes, tem que ficar num volume mais baixo para não atrapalhar"; cada história vem com a música num volume: média
  de -33 a -36 dB nas trilhas medidas). 🟢 1.32.2, `faixas.js` (`medirMusica`, `nivelar`), `app.js` (`cfg.modoMusica`,
  módulo `Musica`, `montarFaixas`), `index.html`.
  (a) Três posições, na história (logo abaixo do 🎶) e em Configurações → 🎶 Música de fundo: Automático (o padrão,
  também para quem já usava o app), Manual e Desligada (a de sempre, `cfg.musica = false`; o botão 🎶 continua ligando
  e desligando, e ao ligar volta a posição em que estava). No Automático o controle deslizante some e aparece
  "Volume da música: automático"; no Manual aparece o controle. A escolha fica em `cfg.modoMusica` (`'auto'` ou `'manual'`).
  (b) História em faixas, Automático: a RN-22 (0,55; 0,35 disso na fala; entradas e saídas suaves) mais o nivelamento
  medido. Um analisador mede a música antes de qualquer ganho; a cada pulso (100 ms) o tocador lê o RMS, faz a
  média de TUDO o que a trilha já tocou (e não dos últimos segundos, para não desfazer o sobe e desce gravado na
  trilha: mais baixa na fala, mais alta nas pausas) e, passado o começo (o primeiro segundo não entra na conta), multiplica o ganho por um fator que leva
  a média da trilha a 0,0126 (-38 dBFS) na saída (na fala vale o 0,35 em cima disso). O fator fica entre 0,5 e 2 e muda devagar (constante de tempo de 1 s, sem degrau);
  trecho de silêncio da própria música (RMS abaixo de 0,001) não conta, o fator fica como estava; sem medida (sem
  WebAudio, áudio de outro endereço sem permissão) o fator fica 1. O controle deslizante não vale.
  (c) História em faixas, Manual: ganho fixo = (volume ÷ 60) × 0,55, sem abaixar na fala e sem nivelamento; as
  entradas e saídas suaves continuam.
  (d) História comum (música do app): Automático é o de antes (baixinha, mais baixa quando a voz lê), no volume
  de fábrica (60): o controle deslizante, escondido, não vale em tela nenhuma; Manual fica no volume do controle (× o nível da história, 0,22), sem abaixar quando a voz lê.
  Sem medição.
  Limites: trilha mais de 6 dB acima ou abaixo do ponto de fator 1 (-32,8 dB) fica fora do alvo, porque o fator para
  em 0,5 e 2; a medida é da soma dos dois canais (o analisador junta em um), então música muito aberta em estéreo sai
  até 3 dB acima do alvo.

### Critérios de aceite

| # | Dado / Quando / Então | Teste (`teste/faixas.js`) |
|---|---|---|
| CA1 | Dado uma história com pasta de faixas válida, quando abro, então vejo as falas com o nome de quem fala, o efeito no lugar em que entra, a capa no alto, e não vejo o botão de baixar a voz | bloco 1 |
| CA2 | Quando toco no play, então vozes, efeitos e música tocam juntos, com efeitos e vozes a menos de 0,3 s um do outro, e as vozes fora do WebAudio | bloco 2 |
| CA3 | Enquanto toca, então a fala do momento fica marcada, entre duas falas nada fica marcado, e o efeito do momento fica marcado | bloco 2 |
| CA4 | Enquanto alguém fala, a música abaixa; entre as falas, sobe de novo (níveis: CA31, desde a 1.32.1) | bloco 2 |
| CA5 | Dado "Efeitos durante a leitura" ou "Música de fundo" desligados, então a faixa correspondente fica muda e as vozes tocam; com os volumes de fábrica, efeitos em 1 e música em 0,55 (CA31) | bloco 6 |
| CA6 | Na história em faixas, a música de fundo do app fica parada | bloco 2 |
| CA7 | Pausar para as três faixas; ⏭ vai para a próxima fala; ⏮ volta; tocar numa fala leva para ela | bloco 3 |
| CA8 | No fim: "fim da história", botão ▶, efeitos e música parados, história lida com uma leitura e sem ponto de retomada | bloco 5 |
| CA9 | Fechar no meio para tudo, guarda o ponto, e ao abrir de novo o app avisa onde parou e continua dali | bloco 4 |
| CA10 | Dado uma pasta que não existe, ou a partitura de outra história, então a história abre no leitor comum, lê com a voz do aparelho e não dá erro | bloco 7 |
| CA11 | Dado que ouvi a história uma vez com internet, quando fico sem internet, então ela abre em faixas, toca e ⏭ pula de fala; faixas, partitura e capa estão na gaveta que não se apaga | bloco 9 |
| CA12 | História sem pasta de faixas continua igual | `teste/caracterizacao.js` (base sem mudança no leitor) |
| CA13 | Dado uma história que já está no aparelho sem faixas, quando o acervo traz a mesma história com faixas e capa, então ela recebe os dois campos, sem repetir | bloco 8 |
| CA14 | Dado uma história em faixas no aparelho, quando o acervo traz a mesma história sem faixas, então ela volta a ser comum | bloco 8 |
| CA15 | Dado que a faixa de vozes não toca, então a história volta ao leitor comum; dado que só a de efeitos falta, então a história toca sem ela | bloco 10 |
| CA16 | Dado uma partitura com defeito que passa na conferência, então a história abre no leitor comum, sem erro | bloco 10 |
| CA17 | Dado que a partitura demora e a pessoa troca de aba, então a história não abre sozinha depois | bloco 10 |
| CA18 | Tocar numa fala da segunda metade sem ouvir não conta como leitura | bloco 10 |
| CA19 | Dado uma partitura com duração maior que a faixa de vozes, depois do fim fechar não guarda ponto de retomada | bloco 10 |
| CA20 | Tocando uma história em faixas, a tela bloqueada recebe o título e a capa da história | bloco 11 |
| CA21 | E recebe a posição na história; pular pela tela bloqueada leva a história para o ponto pedido | bloco 11 |
| CA22 | Ao sair da história em faixas, a tela bloqueada fica sem a capa, a posição e o pular dela, e a história comum aberta em seguida não herda nada | bloco 11 |
| CA23 | História em faixas sem a capa: a tela bloqueada mostra o ícone do app | bloco 11 |
| CA24 | Capa que termina de abrir com a história já tocando: a tela bloqueada troca o ícone pela capa | bloco 11 |
| CA25 | Com a história pausada, pular pela tela bloqueada manda a posição nova para o aparelho | bloco 11 |
| CA26 | Celular que não tem "pular" nem posição: título e botões tocar, pausar e próxima continuam | bloco 11 |
| CA27 | A história está no acervo e aponta para a pasta dela; a partitura é do formato do app, com as 11 falas sem se atropelar; vozes, efeitos, música e capa existem | bloco 12 |
| CA28 | O texto da história traz todas as falas da partitura | bloco 12 |
| CA29 | A produção e os créditos dizem de onde veio cada coisa, e nada vem da ElevenLabs | bloco 12 |
| CA30 | No app, vinda do acervo: abre em faixas (11 falas, 5 sons, capa, nomes de quem fala), as três faixas tocam juntas e a tela bloqueada mostra título e capa | bloco 12 |
| CA31 | Com o volume de fábrica, enquanto alguém fala a música fica em no máximo 0,20; num trecho sem fala fica perto de 0,55, e entre duas falas próximas sobe sem passar disso | blocos 2, 6 e 14 |
| CA32 | Na história, no Manual (desde a 1.32.2; antes, sempre), há um controle de volume da música no volume guardado; baixar para 30 leva a música da história a perto de 0,28, com ou sem fala (até a 1.32.1, 0,10 na fala), guarda o valor e muda o controle das Configurações (e o contrário); cabe em 360 px com os botões do topo na mesma linha; some com a música desligada | bloco 13; `teste/musica.js`, bloco 7 |
| CA33 | No topo do app há um botão 🎶 com nome e dica; em 360 px ele e os outros botões cabem, mesmo com 🎤 e cofre à mostra; um toque desliga a música (🔇, guardado), outro liga, e o botão da história acompanha | `teste/musica.js`, bloco 7 |
| CA34 | Com a música do app tocando, ao abrir uma história em faixas ela desce aos poucos: meio segundo depois ainda toca, mais baixa; com 1 s ainda não parou; depois para | bloco 14 |
| CA35 | No primeiro play a música da história entra do zero, vai subindo e chega a 0,55 num trecho sem fala | bloco 14 |
| CA36 | Ao pausar e ao sair da história tocando, a música desce antes de parar (0,4 s depois ainda toca, mais baixa) e só então para; as vozes param na hora | bloco 14 (pausar e fechar também nos blocos 3, 4 e 5) |
| CA37 | Ao continuar depois da pausa, a música volta do zero, sobe e chega de novo ao nível cheio | bloco 14 |
| CA38 | Quando uma fala vai começar, a música abaixa sem degrau: leva mais de 0,4 s para ir de 0,50 a 0,25 | bloco 14 |
| CA39 | Na história em faixas há três posições, Automático, Manual e Desligada, e o padrão é Automático: o controle deslizante não aparece, o texto diz "Volume da música: automático", o volume guardado (30) não vale (música em 0,55 sem fala) e em 360 px tudo aparece, com os botões do alto na mesma linha | bloco 15 |
| CA40 | Tocar em Manual mostra o controle deslizante no volume guardado (cabe em 360 px) e guarda a escolha; no Manual vale o controle (30 → 0,28), a música não abaixa enquanto alguém fala e não há nivelamento (o que sai é a música vezes o ganho) | bloco 15 (e 13) |
| CA41 | Desligada: a música da história fica sem som, as vozes seguem, o botão 🎶 vira 🔇 na história e no topo, e fica guardado; o 🎶 liga de novo na posição em que estava; com a música desligada, tocar em Manual (ou Automático) liga | bloco 15 |
| CA42 | No Automático, duas trilhas iguais, uma 12 dB mais forte que a outra, ficam depois de 8 s a no máximo 3 dB uma da outra na saída, e as duas a no máximo 3 dB do alvo (-38 dB). Medido: -38,0 dB e -38,6 dB | bloco 16 |
| CA43 | O fator do nivelamento nunca sai de 0,5 a 2 e não dá degrau: duas leituras seguidas (100 ms) diferem menos de 15 %; a trilha forte é abaixada aos poucos (o fator ainda está a caminho quando a música entra) e a fraca é levantada | bloco 16 |
| CA44 | Música em silêncio (5 s no meio da trilha) não faz o fator disparar: quando o som volta, o fator é o de antes do silêncio | bloco 16 |
| CA45 | Nas Configurações e na história comum, em 360 px, em PT e EN: as três posições, o padrão Automático sem controle deslizante; no Automático a música abaixa com a voz lendo (0,072), no Manual não (0,132); Desligada para a música e o 🎶, o interruptor e as três posições das Configurações acompanham; tocar em Automático liga de novo | `teste/musica.js`, bloco 8 (e 4 e 7) |
| CA46 | Dado uma história em capítulos (com `serie`), em faixas ou comum, quando abro em 360 px, então acima do título do capítulo há uma linha de destaque com o nome do livro (`#lt-livro`, maior que a linha miúda, inteira na tela), a barra do alto mostra o nome do livro, e a linha miúda diz "capítulo N de M" sem repetir o nome; história solta fica como antes, sem a linha | bloco 17 |
| CA47 | Dado uma trilha gravada mais baixa num trecho (a produção abaixa a música na fala), quando toca no Automático, então o fator não corre atrás do trecho baixo (menos de 1,6 vez o de antes, cinco segundos depois) e o trecho continua mais de 5 dB abaixo na saída: o nivelamento acerta a trilha inteira, não desfaz o sobe e desce gravado | bloco 16 |
| CA48 | Cada uma das três do piloto: está no acervo e aponta para a pasta dela; partitura `partitura/1` da história certa; os arquivos existem; as falas não se atropelam e cabem na duração; toda pasta de `faixas/` é de uma história do acervo, e vice-versa | bloco 18 |
| CA49 | A música é um arquivo de `musicas/`, em repetição, sem cópia na pasta; sem capa, e a partitura diz isso | bloco 18 |
| CA50 | O narrador começa pelo título; cada fala é um trecho do texto, na ordem; juntas dizem a história inteira, sem pular nem inventar | bloco 18 |
| CA51 | Há um efeito para cada marcador de som do texto (fora o `[som:fim]`), dentro da duração | bloco 18 |
| CA52 | A produção cita o Kokoro, nada da ElevenLabs, e os créditos do app citam a história | bloco 18 |
| CA53 | As faixas de vozes e de efeitos têm a duração da partitura (lidas pelo navegador) | bloco 18 |
| CA54 | Dado "O Mistério dos Biscoitos" vindo do acervo, quando abro e toco, então abre em faixas com todas as falas, os sons e o nome de quem fala, sem espaço de capa; vozes e efeitos tocam juntos; a música do app toca por baixo em repetição; a tela bloqueada mostra o título e o ícone do app | bloco 18 |

### Dados
`historias.json` (campos `faixas` e `capa`) e `faixas/<id da história>/` (`partitura.json`, `vozes.mp3`, `efeitos.mp3`,
música, `capa.jpg`): formato na página C do quadro. No aparelho: nenhum campo novo (`posFrase` e `frasesTotal` em segundos).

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
As 8 perguntas do quadro (páginas B e C). A sincronia das três faixas no iPhone não foi medida (só no Chromium):
pendência #58. Sem cobertura de teste: tela apagada, 4G lento no primeiro play, velocidade e tom.

### Revisão independente da fatia (23/12/2026, uma rodada)
Conversa nova, sem contexto, que não escreveu o código. Veredito: "pode publicar depois de corrigir os itens graves".
Achou 8 falhas, todas corrigidas antes de publicar: (1, grave em rede lenta) música fora da gaveta esperava o download
inteiro, 21,8 s a 100 KB/s contra 0,45 s antes: a música do app voltou ao jeito de antes; (2) partitura com defeito
quebrava a abertura: CA16; (3) a história abria sozinha quando a partitura chegava atrasada: CA17; (4) fechar depois do
fim regravava o ponto: CA19; (5) tocar numa fala contava leitura: CA18; (6) nenhum teste provava o corte em pedaços:
entrou no CA11, e o CA15 cobre a falta de vozes e de efeitos; (7) a música do app ficava calada ao passar de um capítulo
em faixas para um comum; (8) "Baixar a voz" no menu ⋯: RN-18. Conferiu e achou certo: o leitor comum e o PIN seguem como
antes, a cópia guardada pela versão anterior toca na nova, a pasta de faixas não sai do site, todo texto da partitura é
escapado. **Não conferido por ninguém:** Safari e iPhone de verdade, gaveta cheia de verdade, e como o GitHub Pages
responde (o servidor de teste é uma imitação).

### Histórico
- 23/12/2026, 1.30.0: fatia 1 (tocador, encaixe no leitor, gaveta do `sw.js`, `mesclar` com `faixas` e `capa`). Depois da
  revisão do quadro (página F): ponto de retomada nos campos de sempre, retirada, partitura e capa na gaveta fixa, vozes
  fora do WebAudio, próximo capítulo, gaveta em pedaços (o navegador não deixa pular de ponto sem isso).
- 24/12/2026, 1.30.2: RN-19 (capa, posição e pular na tela bloqueada), CA20 a CA23. Hoje nenhuma história pública tem
  faixas nem capa, então na prática nada muda para quem usa até a primeira história em faixas entrar.
  **Revisão independente** (uma rodada, por quem não construiu): "pode publicar". Três defeitos pequenos corrigidos antes
  de publicar: celular antigo perdia os botões da tela bloqueada (CA26), capa atrasada não aparecia (CA24), posição não ia
  com a história pausada (CA25). Uma conferência do teste dizia mais do que provava e foi reescrita (CA22, segunda linha).
  Ficou só na leitura do código: história comum com voz da internet (o teste usa a voz do aparelho). Não conferido: a
  tela bloqueada de verdade em Android e iPhone.
- 24/12/2026, 1.31.0: RN-20 (dois motores de voz, o gratuito é o padrão) e RN-21 (primeira história pública, "O barulho no
  quintal", vozes abertas), CA27 a CA30. **Revisão independente** (uma rodada, por quem não construiu): "pode publicar".
  Conferiu a partitura contra o tocador, o acervo, a junção nos aparelhos que já têm histórias, o `sw.js`, os créditos e
  os volumes por medição. Achados: (1) pela medição, o motor entra muito baixo no começo (28 a 34 s) e pode não ser
  ouvido em alto-falante de celular na fala "você ouviu isso?"; é a mesma faixa de efeitos que o dono ouviu e aprovou
  no piloto B, então fica como está e vai para o ouvido dele (pendência 58); (2) dois detalhes dos créditos que tinham
  caído, repostos; (3) a conferência "a música do app fica calada" não prova nada quando a música do app nem chegou a
  tocar (fica registrado; o teste da RN-6 de verdade é o bloco 6). Não conferido: como soa; iPhone e Safari.
- 24/12/2026, 1.32.1: RN-22 (música abaixo da narração e sem cortes; controle de volume na história; botão 🎶 no topo) e
  RN-23 (regra de produção das trilhas, ainda não implementada no tocador), CA31 a CA38; RN-4, RN-5, CA4 e CA5
  corrigidas para os níveis novos. Pedido do dono depois de ouvir uma história em faixas no app. O bloco 14 também
  prova, com a música do app tocando de verdade, que ela se cala na história em faixas (achado 3 da revisão da 1.31.0).
  Não conferido: como soa (os níveis foram medidos, não ouvidos); iPhone e Safari; aparelho sem WebAudio.
- 24/12/2026, 1.32.2: RN-24 (volume da música Automático, Manual e Desligada; nivelamento medido no Automático da
  história em faixas), CA39 a CA45; RN-22 (a) e (e) e CA32 ajustadas: o controle deslizante passa a ser do Manual, e no
  Manual a música não abaixa na fala. Pedido do dono. O nível foi medido no sinal de verdade (antes dos ganhos e na
  saída), no Chromium. Não conferido: como soa; iPhone e Safari (o analisador com `<audio>` no WebAudio); aparelho sem
  WebAudio; trilha de verdade (as de teste são tons).
  Na mesma versão, CA46: nome do livro em destaque na tela da história em capítulos (dono, 24/12/2026: "Na tela da
  história, era o nome do cap 1 q me confundiu"); vale também para a história comum. `app.js` (`Leitor.abrir`) e
  `index.html` (`#lt-livro`).
- 26/12/2026, 1.32.4: RN-25 (piloto de três histórias comuns gravadas com a voz gratuita), CA48 a CA54. Pedido do dono.
  Conferido por máquina: texto das falas igual ao da história, volume medido, arquivos e duração, abrir e tocar no
  Chromium. Não conferido: como soa (ninguém ouviu antes do dono); iPhone e Safari (MP3 em 24 kHz). O conferente de
  fala (Whisper) marcou 65 de 304 pedaços, quase todos falas de uma ou duas palavras e onomatopeias.
  Revisão independente (uma rodada): achou que o primeiro corte do sopro do fim da frase comia a última sílaba de
  umas vinte frases (corrigido e regravado), que a linha nova do `mesclar` podia atrapalhar a sincronia do progresso
  entre aparelhos (linha retirada: o `pontoFaixas` já resolve), letra esticada virando maiúscula e janela dos sons de
  ambiente contando o silêncio da gravação (corrigidos). Conferiu e achou certo: quem fala cada fala (68 falas lidas
  no contexto), o texto, o ponto dos 14 efeitos, a partitura contra o tocador. Ficou como está: o título aparece no
  cabeçalho e na primeira fala; sete personagens dividem seis cores.
