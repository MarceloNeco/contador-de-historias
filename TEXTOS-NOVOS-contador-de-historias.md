# Textos novos — Contador de Histórias (v1.7.0 em diante)
### Versões revisadas em português e inglês, para entrar no `diretrizes-config.js`

Todos os textos abaixo foram adicionados na aba **Criar**, na seção de geração com IA.

| Chave sugerida | Português (pt-BR) | English (en-US) |
|---|---|---|
| `criar.ambiente.rotulo` | Onde a história acontece | Where the story takes place |
| `criar.ambiente.opcional` | (opcional) | (optional) |
| `criar.ambiente.dica` | Ex.: um sítio com rio e galinheiro | E.g.: a farm with a river and a chicken coop |
| `criar.ambiente.sortear` | 🎲 Sortear outros lugares | 🎲 Shuffle other places |
| `criar.tom.rotulo` | Clima da história | Mood of the story |
| `criar.inspiracao.rotulo` | Parecida com… | Similar to… |
| `criar.inspiracao.opcional` | (inspiração, opcional) | (inspiration, optional) |
| `criar.inspiracao.dica` | Ex.: parecida com Procurando Nemo | E.g.: similar to Finding Nemo |
| `criar.estilo.rotulo` | Ou no estilo de uma história que já temos | Or in the style of a story already here |
| `criar.estilo.nenhuma` | — nenhuma — | — none — |
| `criar.estilo.ajuda` | A IA lê um trecho da história escolhida e imita o jeito de contar: ritmo, humor, tamanho das frases. O enredo continua novo. | The AI reads an excerpt of the chosen story and mirrors how it is told: rhythm, humour, sentence length. The plot stays new. |

## Opções de clima (`TONS`)

| Português | English |
|---|---|
| engraçada | funny |
| misteriosa | mysterious |
| emocionante | moving |
| cheia de aventura | full of adventure |
| calminha para dormir | calm, for falling asleep |
| com uma reviravolta | with a twist |
| de fazer rir alto | laugh-out-loud |
| com um pouquinho de suspense | with a touch of suspense |

## Observação técnica

As listas de sugestão (`AMBIENTES`, `TONS`, `INSPIRACOES`, `TEMAS`, `PERSONAGENS`) estão no
`index.html`, dentro do bloco `/* ----- sugestões ----- */`. Para a versão em inglês, basta
o módulo de diretrizes trocar essas listas quando o idioma for `en`.

O texto do pedido enviado à IA (`montarPrompt`) segue sempre em português, independentemente
do idioma da interface, porque as histórias do acervo são em português. Caso o idioma da
interface passe a definir também o idioma da história, a linha a alterar é a primeira do
`montarPrompt`.


---

# v1.8.0 — Para quem são as histórias (Ajustes)

| Chave sugerida | Português (pt-BR) | English (en-US) |
|---|---|---|
| `publico.titulo` | 👧 Para quem são as histórias | 👧 Who the stories are for |
| `publico.ajuda` | Serve para o site cumprimentar do jeito certo e para a IA escrever falando com quem vai ouvir. Deixando em branco, nada disso aparece. | This lets the app greet correctly and lets the AI write speaking to whoever is listening. Left blank, none of it shows. |
| `publico.nomes.rotulo` | Primeiro nome de quem vai ouvir | First name of whoever is listening |
| `publico.nomes.dica` | Ex.: Lara, Julia — separe por vírgula | E.g.: Lara, Julia — separate with commas |
| `publico.tipo.rotulo` | Quem costuma ouvir | Who usually listens |
| `publico.tipo.vazio` | Prefiro não informar | Prefer not to say |
| `publico.tipo.menina` | Uma menina | One girl |
| `publico.tipo.meninas` | Duas ou mais meninas | Two or more girls |
| `publico.tipo.menino` | Um menino | One boy |
| `publico.tipo.meninos` | Dois ou mais meninos | Two or more boys |
| `publico.tipo.misto` | Meninas e meninos | Girls and boys |
| `publico.citar.titulo` | Cumprimentar pelo nome na história | Greet by name in the story |
| `publico.citar.ajuda` | A IA começa a história com uma saudação curta dirigida a quem vai ouvir. | The AI opens the story with a short greeting to whoever is listening. |
| `publico.previa` | No topo da tela vai aparecer: | The top of the screen will show: |

## Saudações do cabeçalho

| Situação | Português | English |
|---|---|---|
| Nada informado | bom dia! que tal uma história? | good morning! how about a story? |
| Nada informado (tarde) | boa tarde! que tal uma história? | good afternoon! how about a story? |
| Nada informado (noite) | boa noite! que tal uma história? | good evening! how about a story? |
| Com nomes | boa noite, Lara e Julia | good evening, Lara and Julia |
| Só "duas ou mais meninas" | boa noite, meninas | good evening, girls |
| Só "dois ou mais meninos" | boa noite, meninos | good evening, boys |
| Só "meninas e meninos" | boa noite, crianças | good evening, everyone |

**Regra de uma pessoa sem nome:** com "uma menina" ou "um menino" e nenhum nome informado, o
cabeçalho usa a saudação neutra. "Boa noite, menina" soa estranho em português; em inglês
("good evening, girl") o efeito é o mesmo. A lista de nomes, quando preenchida, sempre tem
prioridade sobre o coletivo.


---

# v1.8.0 — Efeitos sonoros novos

| Marcador | Português | English |
|---|---|---|
| `explosao` | Explosão | Explosion |
| `tiro` | Tiro | Gunshot |
| `galope` | Galope | Gallop |
| `latido` | Cachorro | Dog |
| `miado` | Gato | Cat |
| `mugido` | Vaca | Cow |
| `rugido` | Leão | Lion |
| `chiado` | Cobra | Snake |
| `coruja` | Coruja | Owl |
| `galo` | Galo | Rooster |
| `sapo` | Sapo | Frog |
| `elefante` | Elefante | Elephant |

Os nomes dos marcadores dentro do texto (`[som:latido]`) permanecem em português nos dois
idiomas, porque estão gravados nas histórias já existentes. Apenas o rótulo visível muda.


---

# v1.8.1 — Cumprimento falado

| Chave sugerida | Português (pt-BR) | English (en-US) |
|---|---|---|
| `publico.falar.titulo` | Falar o cumprimento antes da história | Say the greeting before the story |
| `publico.falar.ajuda` | Antes de começar a leitura, a voz diz o cumprimento abaixo. | Before the reading starts, the voice says the greeting below. |
| `publico.previa.tela` | No topo da tela: | At the top of the screen: |
| `publico.previa.voz` | Em voz alta: | Out loud: |
| `publico.ouvir` | 🔈 Ouvir o cumprimento | 🔈 Hear the greeting |
| `publico.ouvir.carregando` | preparando a voz… | preparing the voice… |

## A frase falada

| Situação | Português | English |
|---|---|---|
| Com nomes | Olá Lara e Julia, vamos ouvir uma historinha? | Hi Lara and Julia, shall we listen to a little story? |
| Só "duas ou mais meninas" | Olá meninas, vamos ouvir uma historinha? | Hi girls, shall we listen to a little story? |
| Só "dois ou mais meninos" | Olá meninos, vamos ouvir uma historinha? | Hi boys, shall we listen to a little story? |
| Só "meninas e meninos" | Olá crianças, vamos ouvir uma historinha? | Hi everyone, shall we listen to a little story? |
| Nada informado | Olá, vamos ouvir uma historinha? | Hi there, shall we listen to a little story? |

A junção dos nomes segue a regra do idioma: em português, vírgulas e um "e" antes do último
("Ana, Bia e Caio"); em inglês, "and" no mesmo lugar ("Ana, Bia and Caio").


---

# v1.9.0 — Capítulos, duração e desfecho

| Chave sugerida | Português (pt-BR) | English (en-US) |
|---|---|---|
| `criar.capitulos.rotulo` | Quantos capítulos | How many chapters |
| `criar.capitulos.um` | 1 — história única | 1 — single story |
| `criar.capitulos.varios` | {n} capítulos | {n} chapters |
| `criar.capitulos.aviso` | A IA vai escrever {n} capítulos em sequência, um lendo o anterior. Leva alguns minutos e usa {n} pedidos da cota. | The AI will write {n} chapters in sequence, each reading the previous one. It takes a few minutes and uses {n} requests from the quota. |
| `criar.serie.rotulo` | Nome da série | Series name |
| `criar.serie.dica` | Em branco, uso o título do capítulo 1 | Left blank, the title of chapter 1 is used |
| `criar.duracao.historia` | Duração da história | Length of the story |
| `criar.duracao.capitulo` | Duração de cada capítulo | Length of each chapter |
| `criar.duracao.escolher` | Escolher minutos | Pick minutes |
| `criar.duracao.minutos` | Minutos de leitura: | Minutes of reading: |
| `criar.desfecho.rotulo` | Como a história deve terminar | How the story should end |
| `criar.desfecho.ia` | Deixe a IA decidir | Let the AI decide |
| `criar.desfecho.feliz` | Final feliz e calminho, de dormir | Happy, calm ending, for falling asleep |
| `criar.desfecho.reviravolta` | Com uma reviravolta surpreendente | With a surprising twist |
| `criar.desfecho.licao` | Com uma pequena lição, sem moralismo | With a gentle lesson, never preachy |
| `criar.desfecho.engracado` | Final engraçado, de fazer rir | Funny ending, laugh-out-loud |
| `criar.desfecho.circular` | Fecha voltando à primeira cena | Closes by returning to the first scene |
| `criar.desfecho.reencontro` | Todos se reencontram no fim | Everyone reunites at the end |
| `criar.desfecho.revelacao` | A revelação só vem na última frase | The reveal lands only in the final sentence |
| `criar.desfecho.aberto` | Final aberto, com gancho para continuar | Open ending, with a hook to continue |
| `criar.gerar.um` | ✨ Gerar história | ✨ Generate story |
| `criar.gerar.varios` | ✨ Gerar os {n} capítulos | ✨ Generate the {n} chapters |
| `criar.gerando` | escrevendo o capítulo {k} de {n}… | writing chapter {k} of {n}… |
| `criar.aprovar.serie` | 💾 Aprovar e guardar os {n} capítulos | 💾 Approve and save the {n} chapters |
| `modelos.listar` | 🔄 Ver os modelos que a minha chave aceita | 🔄 See which models my key accepts |
| `modelos.aviso` | O Google troca os modelos de tempos em tempos. Se aparecer erro dizendo que o modelo saiu de linha, toque no botão acima e escolha um da lista. | Google retires models from time to time. If an error says the model is gone, tap the button above and pick one from the list. |


---

# v1.10.0 — Voz do aparelho (Android)

| Chave sugerida | Português (pt-BR) | English (en-US) |
|---|---|---|
| `voz.padrao` | 🔧 Padrão do aparelho (o mecanismo escolhido nas Configurações) | 🔧 Device default (the engine chosen in Settings) |
| `voz.recarregar` | 🔄 Recarregar vozes | 🔄 Reload voices |
| `voz.ajuda.botao` | ❓ Instalei uma voz e ela não aparece | ❓ I installed a voice and it does not show |
| `voz.diag` | O navegador enxerga {n} voz(es), {pt} em português · mecanismos: {motores}. | The browser sees {n} voice(s), {pt} in Portuguese · engines: {engines}. |
| `voz.diag.vazio` | O navegador ainda não devolveu nenhuma voz. Toque em Recarregar; se continuar vazio, feche o navegador de vez e abra de novo. | The browser has not returned any voice yet. Tap Reload; if still empty, force-stop the browser and open it again. |
| `voz.legenda` | ⭐ = voz que parece natural. ✅ = em português. A opção Padrão do aparelho usa o mecanismo que estiver escolhido nas Configurações do celular, seja ele qual for. | ⭐ = voice that sounds natural. ✅ = Portuguese. Device default uses whatever engine is chosen in the phone Settings. |
| `voz.ajuda.titulo` | Voz instalada e o site não vê | Voice installed but the site cannot see it |
| `voz.ajuda.p0` | O site só consegue usar as vozes que o navegador entrega. No Android, o navegador só enxerga o mecanismo padrão escolhido nas Configurações — e guarda essa lista até ser fechado de vez. | The site can only use the voices the browser exposes. On Android the browser only sees the default engine chosen in Settings — and keeps that list until it is fully closed. |
| `voz.ajuda.p1` | Configurações → 🔍 "conversão de texto em voz" (na Samsung pode aparecer como Configurações de Leitura de texto Samsung; não é o TalkBack). | Settings → 🔍 "text-to-speech" (on Samsung it may show as Samsung Text-to-speech settings; not TalkBack). |
| `voz.ajuda.p2` | Em Mecanismo preferido, escolha o motor novo (SherpaTTS, Google, Samsung ou Acapela). Toque em Reproduzir e confira que a amostra sai com a voz nova. | Under Preferred engine, choose the new engine (SherpaTTS, Google, Samsung or Acapela). Tap Play and confirm the sample uses the new voice. |
| `voz.ajuda.p3` | Feche o navegador de vez: Configurações → Aplicativos → Chrome (ou Edge) → Forçar parada. Só recarregar a página não basta. | Close the browser for real: Settings → Apps → Chrome (or Edge) → Force stop. Reloading the page is not enough. |
| `voz.ajuda.p4` | Abra o site de novo → Ajustes → toque em 🔄 Recarregar vozes. | Open the site again → Settings → tap 🔄 Reload voices. |
| `voz.ajuda.p5` | Se a voz nova aparecer na lista, escolha-a. Se não aparecer, deixe em 🔧 Padrão do aparelho: o site pede "português do Brasil" sem escolher voz, e o Android responde com o mecanismo padrão — que agora é o novo. | If the new voice shows in the list, pick it. If not, keep 🔧 Device default: the site asks for "Brazilian Portuguese" without naming a voice, and Android answers with the default engine — now the new one. |
| `voz.ajuda.p6` | Toque em ▶️ Testar a voz. Se ainda sair a voz antiga, reinicie o celular uma vez. | Tap ▶️ Test the voice. If the old voice still plays, restart the phone once. |
| `voz.ajuda.edge` | As vozes "Naturais" do Edge de computador não existem no Android — a Microsoft não as libera para sites no celular. O caminho no Android é o mecanismo do sistema. | Desktop Edge "Natural" voices do not exist on Android — Microsoft does not expose them to websites on mobile. On Android the way is the system engine. |

---

# Textos novos — v1.11.0

| Chave sugerida | Português (pt-BR) | English (en-US) |
|---|---|---|
| `voz.guardada.titulo` | ⚡ Voz guardada no aparelho | ⚡ Voice saved on this device |
| `voz.guardada.usar` | Com a voz do celular, usar a voz guardada | With the phone voice, use the saved voice |
| `voz.guardada.usar.ajuda` | Se a história já tem voz de internet inteira no aparelho, toca com ela — sem gastar cota e sem internet. Trocar para a voz do celular não apaga nada. | If the story already has a full online voice on this device, it plays with it — no quota used and no internet needed. Switching to the phone voice deletes nothing. |
| `voz.guardada.total` | Voz guardada ocupando {mb} neste aparelho ({n} trechos). | Saved voice taking up {mb} on this device ({n} parts). |
| `voz.guardada.cota` | O navegador libera até cerca de {mb} para este site. | The browser allows up to about {mb} for this site. |
| `voz.guardada.vazio` | Nenhuma voz guardada ainda. | No saved voice yet. |
| `voz.guardada.inteira` | ✅ inteira | ✅ complete |
| `voz.guardada.parte` | ◐ em parte | ◐ partial |
| `voz.guardada.selo` | ⚡ voz guardada | ⚡ voice saved |
| `voz.guardada.selo.parte` | ◐ voz em parte | ◐ voice partly saved |
| `voz.guardada.faixa.usando` | 🟢 Voz guardada ({voz}) — não gasta cota · toque para usar a voz do celular | 🟢 Saved voice ({voz}) — no quota used · tap to use the phone voice |
| `voz.guardada.faixa.oferta` | 🎙️ Esta história tem voz guardada ({voz}) — toque para ouvir com ela | 🎙️ This story has a saved voice ({voz}) — tap to listen with it |
| `voz.guardada.apagar.uma` | 🗑️ apagar a voz guardada desta história ({mb}) | 🗑️ delete this story's saved voice ({mb}) |
| `voz.guardada.apagar.sobras` | 🧹 Apagar a voz de histórias que não existem mais | 🧹 Delete voice of stories that no longer exist |
| `voz.guardada.apagar.tudo` | 🗑️ Apagar toda a voz guardada | 🗑️ Delete all saved voice |
| `publico.proteger` | 🛡️ Não mandar os nomes para a IA | 🛡️ Don't send the names to the AI |
| `publico.proteger.ajuda` | Antes de pedir uma história, os nomes viram códigos ([NOME1], [NOME2]…) e voltam ao normal aqui no aparelho. A IA nunca recebe os nomes das crianças. | Before a story is requested, names become codes ([NAME1], [NAME2]…) and are restored here on the device. The AI never receives the children's names. |
| `publico.outros` | Outros nomes para proteger (opcional — irmãos, pets, escola) | Other names to protect (optional — siblings, pets, school) |
| `publico.voz.aviso` | A voz de internet precisa receber o texto para ler — inclusive os nomes. Para nada sair do aparelho, use a voz do celular. | The online voice has to receive the text to read it — names included. To keep everything on the device, use the phone voice. |
| `mic.titulo` | 🎤 Comandos de voz (experimental) | 🎤 Voice commands (experimental) |
| `mic.mostrar` | Mostrar o botão 🎤 | Show the 🎤 button |
| `mic.mostrar.ajuda` | Toque no 🎤 e fale um comando. O microfone só abre com o toque. No Chrome, o que é falado vai ao Google para virar texto. | Tap 🎤 and say a command. The microphone only opens on tap. In Chrome, what is said goes to Google to be transcribed. |
| `mic.ia` | Entender frases livres com a IA | Understand free-form requests with AI |
| `mic.ia.ajuda` | Quando nenhum comando fixo servir, a IA que escreve as histórias tenta entender o pedido. Gasta um pouquinho da cota. | When no fixed command fits, the story-writing AI tries to understand the request. Uses a little quota. |
| `mic.falar` | 🎤 Pode falar… | 🎤 Go ahead… |
| `mic.naoentendi` | Ouvi: "{frase}" — não sei fazer isso ainda | I heard: "{frase}" — I can't do that yet |
| `mic.semsuporte` | Este navegador não reconhece fala. No Android, use o Chrome. | This browser doesn't recognise speech. On Android, use Chrome. |
| `aviso.criancas` | (parágrafo "Crianças" do Aviso de uso — texto jurídico, ver `index.html`) | Children. Content is meant to be heard by children, always on an adult's initiative and supervision. No feature requests children's data. Names entered in settings stay on the device and, by default, are replaced by codes before any AI request, being restored locally. Online voice services, when chosen, receive the text to be read, which may include names; the device voice sends nothing. Surnames, school, address, images or any identifying detail of a child should not be entered, nor stories containing real names published in the repository. Reference: the child's best interest and art. 14 of Brazil's LGPD. |
| `aviso.comandos` | (parágrafo "Comandos de voz" do Aviso de uso) | Voice commands. Off by default. When on, the browser's speech recognition may send captured audio to the browser vendor for transcription; the microphone opens only by tapping its button. |

Comandos falados (PT → EN): tocar/continuar → play/continue · pausar → pause · voltar/repetir → back/repeat · avançar/pular → skip · próximo capítulo → next chapter · capítulo anterior → previous chapter · do início → from the start · mais rápido → faster · mais devagar → slower · favorita → favourite · já lida → already read · fechar → close · história da noite → tonight's story · acervo → library · criar uma história sobre … → create a story about … · ler a história do … → read the story of …
(O reconhecimento em inglês ainda não está ligado — os padrões são em português.)

---

# Textos novos — v1.11.1

| Chave sugerida | Português (pt-BR) | English (en-US) |
|---|---|---|
| `leitor.fechar` | Fechar a história | Close the story |
| `leitor.inicio` | Ir para o Início | Go to Home |
| `topo.marca` | Contador de Histórias — ir para o Início | Storyteller — go to Home |
| `midia.artista` | Contador de Histórias | Storyteller |


---

# v1.12.0 — Troca de IA, cofre, testar a chave e AssistONE

Os textos montados na hora (com nome da IA, tela atual etc.) já saem em PT e EN pelo próprio
`index.html` (`T(pt, en)`, seguindo o PT | EN do módulo). Os rótulos fixos estão no
`diretrizes-config.js`.

| Onde | Português (pt-BR) | English (en-US) |
|---|---|---|
| Aviso de troca (cota) | 🔁 <IA> está sem cota agora — usando <outra> | 🔁 <AI> is out of quota right now — using <other> |
| Aviso de troca (crédito) | 🔁 <IA> está sem crédito agora — usando <outra> | 🔁 <AI> is out of credit right now — using <other> |
| Aviso de troca (chave) | 🔁 <IA> recusou a chave — usando <outra> | 🔁 <AI> refused the key — using <other> |
| Aviso de troca (sem chave) | 🔁 <IA> está sem chave — usando <outra> | 🔁 <AI> has no key — using <other> |
| Cofre, selo | ✓ chave salva / sem chave | ✓ key saved / no key |
| Botão | 🔑 Testar a chave | 🔑 Test the key |
| Teste, ok | ✓ Chave válida | ✓ Key is valid |
| Teste, falta permissão | ✓ Chave válida — sem permissão para este teste, mas serve para gerar | ✓ Key is valid — no permission for this test, but it works for generating |
| Teste, recusada | Chave recusada — copie inteira ou crie outra | Key refused — copy it whole or create a new one |
| Teste, sem resposta | Sem resposta (rede ou bloqueio do navegador). A chave ficou salva — tente usar. | No answer (network or browser block). The key is saved — try using it. |
| ElevenLabs, vozes | A chave é válida, mas não tem a permissão voices_read para listar as vozes. Crie a chave com essa permissão. | The key is valid but lacks the voices_read permission to list voices. Create the key with that permission. |
| Ajustes | Saiba mais | Learn more |
| Ajustes, AssistONE | AssistONE ativado · Abrir o AssistONE · Recomeçar dicas | AssistONE on · Open AssistONE · Restart tips |
| AssistONE, balão | Olá! Eu sou o AssistONE 👋 · Você está em <tela> · Tour rápido · Procurar algo · Ajuda desta tela · Agora não · Desligar o AssistONE | Hi! I'm AssistONE 👋 · You are in <screen> · Quick tour · Find something · Help for this screen · Not now · Turn AssistONE off |
| AssistONE, busca | O que você procura? · Não achei. · Você quis dizer… | What are you looking for? · Nothing found. · Did you mean… |
| AssistONE, tour | Tour rápido · Próximo › · Sair · Fim do tour ✨ | Quick tour · Next › · Exit · Tour done ✨ |
| AssistONE, dica | Entendi · Mais ajuda | Got it · More help |
| AssistONE, telas | Início / Acervo / Criar / Ajustes, com a frase e a ajuda de cada uma (ver `TELAS` no `index.html`) | Home / Library / Create / Settings, each with its sentence and help (see `TELAS` in `index.html`) |


---

# v1.13.0 — Faixa de anúncios em carrossel

| Onde | Português (pt-BR) | English (en-US) |
|---|---|---|
| Etiqueta da faixa | ANÚNCIO | AD |
| Botão × | Fechar anúncios | Close ads |
| Região (leitor de tela) | Anúncios | Ads |

Os textos de cada anúncio vêm do `anuncios.json` central (campo `frase` com `pt` e `en`).


---

# v1.14.0 — Fila de voz e voz guardada preservada

| Onde | Português (pt-BR) | English (en-US) |
|---|---|---|
| Ajustes, título | 📥 Fila de voz | 📥 Voice queue |
| Ajustes, explicação | Baixa a voz de várias histórias, uma por vez, e tenta de novo sozinha quando a cota acaba. | Downloads the voice of several stories, one at a time, and retries on its own when the quota runs out. |
| Botões | ➕ Escolher histórias · ▶️ Continuar · ⏸ Pausar · Esvaziar a fila | ➕ Choose stories · ▶️ Resume · ⏸ Pause · Empty the queue |
| Estado | N na fila · trabalhando… · N na fila, pausada · Nenhuma história na fila. | N queued · working… · N queued, paused · No stories in the queue. |
| Andamento | gerando o trecho X de Y · cota cheia — tento de novo às HH:MM (tentativa N) · não respondeu — … · sem internet — continuo quando voltar · esperando você fechar a história aberta… | generating clip X of Y · quota full — retrying at HH:MM (attempt N) · no answer — … · offline — resuming when it is back · waiting for you to close the open story… |
| Avisos | ✅ Voz pronta: <título> · 🎉 Fila de voz terminada · 📥 Continuando a fila de voz… · Fila de voz pausada: <motivo> | ✅ Voice ready: <title> · 🎉 Voice queue finished · 📥 Resuming the voice queue… · Voice queue paused: <reason> |
| Escolher | Marque as histórias. A fila baixa uma por vez e insiste sozinha quando a cota acaba. · Marcar as que faltam · Desmarcar · Pôr na fila (N) · ✅ inteira · ◐ em parte · ○ sem voz · 📥 na fila | Tick the stories. The queue downloads one at a time and keeps retrying when the quota runs out. · Tick the missing ones · Untick all · Add to queue (N) · ✅ complete · ◐ partial · ○ no voice · 📥 queued |
| Início | 📥 Baixando vozes: N na fila · … | 📥 Downloading voices: N queued · … |
| Menu ⋯ da história | 📥 Pôr na fila de voz | 📥 Add to the voice queue |
| Proteção | 🔒 Protegida: o navegador não apaga a voz sozinho. Atualizar o app também não apaga. | 🔒 Protected: the browser will not delete the voice on its own. Updating the app does not delete it either. |
| Proteção (sem garantia) | ⚠️ Se o aparelho ficar sem espaço, o navegador pode apagar a voz. Instalar o app na tela inicial ajuda; para garantir, guarde num arquivo. | ⚠️ If the device runs out of space, the browser may delete the voice. Installing the app on the home screen helps; to be safe, save it to a file. |
| Arquivo | 💾 Guardar num arquivo · 📂 Trazer de um arquivo · Arquivo com X pronto — guarde num lugar seguro · ✅ N trechos trazidos · N já estavam aqui · Este arquivo não é uma voz guardada do Contador de Histórias. | 💾 Save to a file · 📂 Bring from a file · File with X ready — keep it somewhere safe · ✅ N clips brought in · N were already here · This file is not a Storyteller saved voice. |


---

# v1.15.0 — Voz premium e IA de histórias da SolverONE

| Onde | Português (pt-BR) | English (en-US) |
|---|---|---|
| Botão de motor | ✨ SolverONE · premium, sem chave | ✨ SolverONE · premium, no key |
| Sem login | Voz e histórias com a qualidade da SolverONE, sem precisar de chave. Entre com a sua conta para usar. · Entrar com a conta SolverONE | SolverONE-quality voice and stories, no key needed. Sign in with your account to use them. · Sign in with a SolverONE account |
| Conectado | Conectado como <e-mail> · plano <plano> · Usado este mês: X de Y caracteres (≈ N min de história) · Sem limite no seu plano · Sair da conta SolverONE | Signed in as <e-mail> · plan <plan> · Used this month: X of Y characters (≈ N min of story) · No limit on your plan · Sign out of SolverONE |
| Sem acesso | A sua conta ainda não está liberada. · Disponível nos planos pagos da SolverONE. · Você usou todo o saldo deste mês (X de Y). Renova no dia 1. | Your account is not approved yet. · Available on SolverONE paid plans. · You used all of this month's allowance (X of Y). It renews on the 1st. |
| Janela de conta | Conta SolverONE · A mesma conta vale em todos os apps da SolverONE… · Entrar · Entrar com Google · Criar conta · Esqueci a senha · Nova senha · Salvar a senha | SolverONE account · The same account works in every SolverONE app… · Sign in · Sign in with Google · Create account · Forgot password · New password · Save password |
| Erros | E-mail ou senha incorretos. · Confirme o e-mail primeiro… · Este e-mail já tem conta… · Senha fraca… · Acabou o saldo deste mês na SolverONE (renova no dia 1). · A SolverONE está ocupada agora… · A IA não aceitou escrever este pedido… | Wrong e-mail or password. · Confirm your e-mail first… · This e-mail already has an account… · Weak password… · This month's SolverONE allowance is used up (renews on the 1st). · SolverONE is busy right now… · The AI would not write this request… |
| Avisos | ✨ Conta SolverONE conectada · Conta SolverONE desconectada · Senha trocada ✓ | ✨ SolverONE account connected · SolverONE account disconnected · Password changed ✓ |

A mensagem para quem não tem o plano pode ser trocada no RootifyONE (PT e EN).


---

# v1.16.0 — Convite da voz premium e da IA da SolverONE

| Onde | Português (pt-BR) | English (en-US) |
|---|---|---|
| Botão | ✨ SolverONE ⓘ · premium, sem chave | ✨ SolverONE ⓘ · premium, no key |
| Leitor de tela | Voz premium SolverONE — saiba mais · IA de histórias SolverONE — saiba mais | SolverONE premium voice — learn more · SolverONE story AI — learn more |
| Convite, voz | Uma voz que conta a história como gente: calma, expressiva, do jeito que se conta na hora de dormir. · 🎭 Emoção, pausas e sussurros de contador de histórias de verdade · 🔑 Sem chave e sem configurar nada · 📱 Fica guardada no aparelho: ouvir de novo não gasta nada e funciona sem internet | A voice that tells the story like a person: calm, expressive, the way stories are told at bedtime. · 🎭 Emotion, pauses and whispers like a real storyteller · 🔑 No key and nothing to set up · 📱 Stays on the device: listening again costs nothing and works offline |
| Convite, IA | A IA da SolverONE escreve as histórias por você, com mais capricho, dentro do seu plano. · 🖋️ Enredo, ritmo e final de dormir mais caprichados · 🛡️ Os nomes das crianças continuam protegidos | SolverONE AI writes the stories for you, with more care, within your plan. · 🖋️ Richer plots, rhythm and bedtime endings · 🛡️ Children's names stay protected |
| Situação | Chega em breve nos planos pagos da SolverONE. · Faz parte dos planos pagos da SolverONE. Já é assinante? Entre com a sua conta. · Você já usou todo o saldo deste mês. Renova no dia 1. | Coming soon to SolverONE paid plans. · Part of SolverONE paid plans. Already a subscriber? Sign in with your account. · You have used all of this month's allowance. It renews on the 1st. |
| Botões | ▶️ Ouvir uma amostra · ⏸ Parar · Entendi | ▶️ Hear a sample · ⏸ Stop · Got it |
| Frase da amostra | ver `AMOSTRA-VOZ-PREMIUM-contador-de-historias.md` | see `AMOSTRA-VOZ-PREMIUM-contador-de-historias.md` |


---

# v1.16.1 — Amostra toca sozinha

Sem texto novo na tela: a amostra toca ao abrir o convite e aceita MP3 ou WAV.


---

# v1.16.2 — Nome novo

| Onde | PT | EN |
|---|---|---|
| Nome do app (topo, aba do navegador, ícone instalado, Sobre) | UM Contador de Histórias | ONE Storyteller (nome do app em inglês, usado pelo módulo comum) |
| Novidades | O app agora se chama UM Contador de Histórias · A amostra da voz premium já vem com o app | — |


# v1.17.0 — Topo padrão, menus e AssistONE (02/Out/2026)

| Onde | Português (pt-BR) | English (en-US) |
|---|---|---|
| Topo | Menu · Buscar · Mensagens · Perfil | Menu · Search · Messages · Profile |
| Barra de baixo | Início · Acervo · Criar · Configurações | Home · Library · Create · Settings |
| Gaveta ☰ | Buscar · Mensagens · AssistONE · Novidades · Aviso de uso · versão | Search · Messages · AssistONE · What's new · Terms of use · version |
| Gaveta ☰ | Fechar o menu | Close the menu |
| Menu 👤 | Visitante · Sem conta: nada sai deste aparelho. | Guest · No account: nothing leaves this device. |
| Menu 👤 | Conta neste aparelho: nenhuma · Entrar · Sair | Account on this device: none · Sign in · Sign out |
| Menu 👤 | SolverONE: não conectado | SolverONE: not signed in |
| Menu 👤 | Membro · Anunciante · via senha / digital / Google · desde | Member · Advertiser · via password / fingerprint / Google · since |
| Menu 👤 | São duas contas diferentes: a deste aparelho guarda histórias e chaves só aqui; a SolverONE dá a voz premium e a IA da plataforma. | They are two different accounts: this device's one keeps stories and keys here only; SolverONE gives the premium voice and the platform AI. |
| Menu 👤 | Configurações · Tema claro · Efeitos sonoros · AssistONE · Sair | Settings · Light theme · Sound effects · AssistONE · Sign out |
| Menu 👤 | Você saiu · Você saiu da conta deste aparelho | Signed out · Signed out of this device's account |
| Configurações | Idioma e aparência | Language and appearance |
| Configurações | Idioma — Português ou inglês, em todo o app. | Language — Portuguese or English, across the app. |
| Configurações | Tema claro — Fundo claro para o dia. O escuro é o padrão, feito para a hora de dormir. | Light theme — Light background for daytime. Dark is the default, made for bedtime. |
| Configurações | Reduzir animações — Para o balanço do AssistONE e as transições do app. | Reduce animations — Stops the AssistONE bounce and the app transitions. |
| Configurações | Notificações, instalação e nuvem | Notifications, install and cloud |
| Mensagens | Mensagens · Caixa de entrada · Arquivadas · Ver · Marcar como lida · Arquivar · Desarquivar · Fechar | Messages · Inbox · Archived · Open · Mark as read · Archive · Unarchive · Close |
| Mensagens | Aviso do app · Aviso da SolverONE · Novidades da versão … · n mensagens novas · não lidas | App notice · SolverONE notice · What's new in version … · n new messages · unread |
| Mensagens | Nada por aqui. Os avisos do app e da SolverONE chegam nesta caixa. | Nothing here. App and SolverONE notices arrive in this box. |
| Busca | Buscar · História, tela ou função · Histórias · Telas e funções · você quis dizer… · Não achei nada com esse nome. | Search · Story, screen or function · Stories · Screens and functions · did you mean… · Nothing found with that name. |
| AssistONE | AssistONE — ajuda e assistente (aria-label) | AssistONE — help and assistant |
| Tour | O ☰ abre o menu com todas as telas, a busca e as mensagens. | The ☰ opens the menu with every screen, search and messages. |
| Tour | O perfil mostra quem está conectado e abre Configurações, tema, som e Sair. | The profile shows who is signed in and opens Settings, theme, sound and Sign out. |
| Tour | A barra de baixo leva ao Início, ao Acervo, a Criar e às Configurações. | The bottom bar takes you Home, to the Library, Create and Settings. |


---

# v1.18.0 — Conta SolverONE no padrão comum

| Onde | PT | EN |
|---|---|---|
| Configurações, título | ✨ Conta SolverONE | ✨ SolverONE account |
| Conta, sem conta | A mesma conta de todos os apps da SolverONE. Dá a voz premium e a IA da plataforma, conforme o seu plano. Sem conta, tudo continua só neste aparelho. · Entrar ou criar conta | The same account for every SolverONE app. It gives the premium voice and the platform AI, depending on your plan. Without an account, everything stays on this device only. · Sign in or create account |
| Conta, conectado | Conectado como … · desde … · Vale em todos os apps da SolverONE neste aparelho (OmniLifeONE, MoneyTRIO…). · Sair da conta neste aparelho · Encerrar minha conta / pedir exclusão dos meus dados | Signed in as … · since … · Works in every SolverONE app on this device (OmniLifeONE, MoneyTRIO…). · Sign out on this device · Close my account / ask to erase my data |
| Sair | Conta SolverONE desconectada neste aparelho | SolverONE account disconnected on this device |
| Link de fora | Conectar uma conta? · Este link quer conectar a conta SolverONE … neste aparelho (vale para todos os apps da SolverONE). Foi você que pediu? · Sim, sou eu · Não fui eu · Tudo bem: nenhuma conta foi conectada. | Connect an account? · This link wants to connect the SolverONE account … on this device (it applies to every SolverONE app). Did you request it? · Yes, it's me · It wasn't me · OK: no account was connected. |
| Encerrar | Encerrar minha conta SolverONE · Você perde o acesso na hora, em todos os apps da SolverONE, e pede a exclusão dos seus dados pessoais. · Quer contar o motivo? (opcional) · As histórias e as vozes guardadas neste aparelho continuam aqui. Para apagar: Configurações → Zona de perigo → Apagar tudo deste celular. · Continuar · Cancelar | Close my SolverONE account · You lose access right away, in every SolverONE app, and ask for your personal data to be erased. · Would you like to tell us why? (optional) · The stories and saved voices on this device stay here. To erase them: Settings → Danger zone → Erase everything on this phone. · Continue · Cancel |
| Encerrar, 2ª tela | Última confirmação · Seus dados pessoais serão anonimizados em até 15 dias e isso não dá para desfazer. · Encerrar minha conta · Não deu para registrar o pedido: … Escreva para … | Last confirmation · Your personal data will be anonymised within 15 days and this cannot be undone. · Close my account · Could not register the request: … Write to … |
| Encerrada | Sua conta SolverONE foi encerrada · Ela não foi excluída: fica encerrada para auditoria e obrigações legais, e os seus dados pessoais são anonimizados quando você pede a exclusão. · As histórias e as vozes deste aparelho continuam aqui. · Dúvidas ou reativação: … | Your SolverONE account has been closed · It was not deleted: it stays closed for audit and legal duties, and your personal data is anonymised when you request erasure. · The stories and voices on this device stay here. · Questions or reactivation: … |
| Bloqueada | ⛔ Esta conta SolverONE está bloqueada. | ⛔ This SolverONE account is blocked. |
| Histórias e backup | Trazer as histórias que vêm com o app · Ao abrir, buscar as histórias novas do acervo do app. · Exportar baixa um arquivo com as suas histórias, para guardar ou levar para outro aparelho (lá, use Importar). Ele tem os nomes das crianças: guarde só para você e não publique. | Bring the stories that come with the app · On opening, fetch new stories from the app's library. · Export downloads a file with your stories, to keep or take to another device (there, use Import). It has the children's names: keep it to yourself and do not publish it. |


---

# v1.19.0 — Cópia protegida e espaço maior para as histórias

| Onde | PT | EN |
|---|---|---|
| Configurações, título | 💾 Histórias e cópia de segurança | 💾 Stories and safety copy |
| Botões | 🔒 Guardar uma cópia · 📂 Trazer uma cópia | 🔒 Save a copy · 📂 Restore a copy |
| Dica | A cópia sai protegida por uma senha sua e por um código para anotar num papel. Para trazer de volta, aqui ou em outro aparelho, use Trazer uma cópia: nada se repete. | The copy comes out protected by your password and by a code to write down on paper. To bring it back, here or on another device, use Restore a copy: nothing is repeated. |
| Guardar | 🔒 Guardar uma cópia protegida · A cópia leva as suas histórias, onde você parou e os ajustes (as chaves de IA não vão). Ela sai embaralhada: só abre com a senha que você escolher agora ou com um código que vou mostrar para você anotar. · Senha da cópia (pelo menos 6 letras ou números; 8 ou mais é melhor) · Ex.: estrela-do-mar-27 · Repita a senha · Fazer a cópia · Cancelar | 🔒 Save a protected copy · The copy takes your stories, where you stopped and your settings (AI keys are left out). It comes out scrambled: it only opens with the password you choose now or with a code I will show you to write down. · Copy password (at least 6 letters or numbers; 8 or more is better) · E.g.: starfish-27 · Repeat the password · Make the copy · Cancel |
| Guardar, erros | A senha precisa ter pelo menos 6 letras ou números. · As duas senhas não são iguais. Digite de novo. · Não deu para fazer a cópia agora. Tente de novo. | The password needs at least 6 letters or numbers. · The two passwords are not the same. Type them again. · Could not make the copy now. Try again. |
| Pílula | Fazendo a cópia protegida · protegendo com a senha… · protegendo com o código… · Abrindo a cópia protegida | Making the protected copy · protecting with the password… · protecting with the code… · Opening the protected copy |
| Código | 📝 Anote este código num papel · Se esquecer a senha, é com este código que a cópia abre. Ele aparece só agora: guarde o papel junto com os documentos da casa (não deixe salvo no celular). · 📋 Copiar o código · Código copiado. Anote no papel também. · Anotei o código num papel · ⬇️ Baixar a cópia · Cópia guardada: … | 📝 Write this code down on paper · If you forget the password, this code opens the copy. It shows up only now: keep the paper with the household documents (do not leave it saved on the phone). · 📋 Copy the code · Code copied. Write it on paper too. · I wrote the code down on paper · ⬇️ Download the copy · Copy saved: … |
| Trazer | 🔓 Trazer uma cópia protegida · Digite a senha desta cópia ou o código anotado no papel. Nada do que já está aqui se repete nem se perde. · Senha ou código (ex.: ABCDE-…) · Abrir e trazer · A senha ou o código não confere. Confira as letras e tente de novo. · Não deu para abrir este arquivo. Ele pode estar incompleto. | 🔓 Restore a protected copy · Type this copy's password or the code written on paper. Nothing already here is repeated or lost. · Password or code (e.g. ABCDE-…) · Open and restore · The password or code does not match. Check the letters and try again. · Could not open this file. It may be incomplete. |
| Trazida | ✅ Cópia trazida · N história(s) nova(s) entraram. · N já estavam aqui e não foram repetidas. · N ajuste(s) que estavam vazios foram preenchidos. · N história(s) novas · N já estavam · Nada novo: tudo já estava aqui | ✅ Copy restored · N new story(ies) came in. · N were already here and were not repeated. · N empty setting(s) were filled in. · N new story(ies) · N already here · Nothing new: everything was already here |
| Apagar tudo | 🗑️ Apagar tudo deste aparelho · Apaga as histórias, os ajustes e as contas de leitura deste aparelho. Não dá para desfazer. · Antes, guarde uma cópia protegida: com ela você traz tudo de volta, aqui ou em outro aparelho. · 🔒 Guardar a cópia agora · Já tenho uma cópia · continuar | 🗑️ Erase everything on this device · Erases the stories, settings and reading counts on this device. It cannot be undone. · First, save a protected copy: with it you bring everything back, here or on another device. · 🔒 Save the copy now · I already have a copy · continue |
| Apagar, 2ª tela | Última confirmação · Vai sair deste aparelho: todas as histórias, os ajustes e as contas de leitura. · Apagar também as vozes guardadas (N MB) · A conta SolverONE continua conectada (para sair, use o cartão Conta SolverONE). · Apagar tudo | Last confirmation · This will leave this device: all stories, settings and reading counts. · Also erase the saved voices (N MB) · The SolverONE account stays connected (to sign out, use the SolverONE account card). · Erase everything |
| Espaço | Sem espaço no aparelho para salvar 😕 | No space on the device to save 😕 |

---

# v1.20.0 — Minhas histórias na conta

| Onde | PT | EN |
|---|---|---|
| Configurações, título | ☁️ Minhas histórias na conta | ☁️ My stories in the account |
| Cartão, sem conta | Entre na conta SolverONE (cartão acima) para guardar as suas histórias na conta e ver nos outros aparelhos. | Sign in to your SolverONE account (card above) to keep your stories in the account and see them on your other devices. |
| Cartão, em preparação | Em preparação: em breve as suas histórias vão poder ir para a conta, cifradas. Por enquanto, ficam neste aparelho (use a cópia protegida para levar). · A SolverONE desligou isto por agora. As suas histórias continuam neste aparelho. · Este navegador não deixa guardar a chave com segurança (janela anônima?). Abra o app normalmente para usar. · Sem internet agora. Quando voltar, este cartão mostra as opções. | Coming soon: your stories will be able to go to the account, encrypted. For now, they stay on this device (use the protected copy to move them). · SolverONE switched this off for now. Your stories stay on this device. · This browser does not let the key be stored safely (private window?). Open the app normally to use it. · No internet right now. When it is back, this card shows the options. |
| Cartão, ligar | Guarde as suas histórias, onde parou e os ajustes na conta, cifrados, e veja tudo nos outros aparelhos. Continua funcionando sem internet. · ☁️ Ligar (4 passos) | Keep your stories, where you stopped and settings in the account, encrypted, and see everything on your other devices. It still works offline. · ☁️ Switch on (4 steps) |
| Cartão, outro aparelho | A sua conta já guarda histórias de outro aparelho. Para trazer para cá, digite o código de recuperação. · 🔑 Digitar o código | Your account already keeps stories from another device. To bring them here, type the recovery code. · 🔑 Type the code |
| Cartão, ligada | ✓ Tudo salvo na sua conta · ✋ Falta escolher qual fica · ⏳ N mudança(s) aguardando para subir · ⏳ Conferindo com a conta… · N história(s) suas · 🔄 Conferir agora · Desligar neste aparelho · A conta não aceitou agora (…) · Sem internet: guardo quando voltar. | ✓ Everything saved in your account · ✋ Still need to choose which stays · ⏳ N change(s) waiting to go up · ⏳ Checking with the account… · N story(ies) of yours · 🔄 Check now · Switch off on this device · The account did not accept it now (…) · No internet: I will save when it is back. |
| Cartão, avisos | ✋ N história(s) mudaram em dois aparelhos · Escolher qual fica · N histórias saíram deste aparelho de uma vez. Tirar também da conta (e dos outros aparelhos)? · Tirar da conta · Trazer de volta | ✋ N story(ies) changed on two devices · Choose which stays · N stories left this device at once. Remove them from the account (and other devices) too? · Remove from account · Bring them back |
| Passo 1 | Passo 1 de 4 · ☁️ O que vai para a conta · As histórias que você criou ou trouxe, onde parou em cada uma, as favoritas, os seus ajustes de leitura e as contas de leitura. As do acervo do app não sobem: elas já vêm com o app. As chaves de IA e as vozes guardadas ficam só neste aparelho. · Continuar · Agora não | Step 1 of 4 · ☁️ What goes to the account · The stories you created or brought in, where you stopped in each one, favorites, your reading settings and reading counts. The app's own stories do not go up: they already come with the app. AI keys and saved voices stay on this device only. · Continue · Not now |
| Passo 2 | 🔒 Quem consegue ler · Tudo sai embaralhado deste aparelho, inclusive os nomes das crianças. Nem a equipe da SolverONE consegue ler. Só abre num aparelho seu: neste, ou num novo com o código que vou mostrar agora. | 🔒 Who can read it · Everything leaves this device scrambled, including the children's names. Not even the SolverONE team can read it. It only opens on a device of yours: this one, or a new one with the code I will show you now. |
| Passo 3 | 📝 Anote o código de recuperação · Escreva num papel e guarde junto com os seus documentos. Num aparelho novo, as histórias só abrem com ele. Se perder o código e este aparelho, nem a SolverONE consegue abrir. · Anotei o código num papel | 📝 Write down the recovery code · Write it on paper and keep it with your documents. On a new device, the stories only open with it. If you lose the code and this device, not even SolverONE can open them. · I wrote the code on paper |
| Passo 4 | 👨‍👩‍👧 Autorização do responsável · As histórias podem ter o nome e o jeito das crianças. Pela lei (LGPD), quem autoriza guardar isso na conta é o pai, a mãe ou o responsável. · Sou o responsável pelas crianças das histórias e autorizo guardar estas histórias, cifradas, na minha conta SolverONE. Posso desligar ou pedir a exclusão quando quiser. · Dúvidas sobre os seus dados: privacidade@solverone.com.br · Vão para a conta N história(s) deste aparelho. · Ainda não há histórias suas neste aparelho; as próximas vão sozinhas. · ☁️ Ligar e levar as histórias | 👨‍👩‍👧 Guardian's permission · Stories may have the children's names and traits. By law (LGPD), the parent or guardian is who allows keeping this in the account. · I am the guardian of the children in the stories and I allow these stories to be kept, encrypted, in my SolverONE account. I can switch it off or ask for erasure whenever I want. · Questions about your data: privacidade@solverone.com.br · N story(ies) from this device will go to the account. · There are no stories of yours on this device yet; the next ones go automatically. · ☁️ Switch on and take the stories |
| Código | 🔑 Abrir as histórias da conta neste aparelho · A sua conta já guarda histórias. Para abrir aqui, digite o código de recuperação que você anotou quando ligou no primeiro aparelho. · Código de recuperação · Abrir e trazer as histórias · O código tem 20 letras e números (os tracinhos não contam). · Esse código não abriu. Confira as letras e tente de novo. · Outro aparelho seu acabou de ligar: use o código que apareceu nele. | 🔑 Open the account stories on this device · Your account already keeps stories. To open them here, type the recovery code you wrote down when you switched it on on the first device. · Recovery code · Open and bring the stories · The code has 20 letters and numbers (dashes do not count). · That code did not open it. Check the letters and try again. · Another device of yours just switched it on: use the code shown there. |
| Pílula | Levando suas histórias para a conta · Trazendo as histórias da conta · protegendo a chave com o código… · conferindo o código… · trazendo o que já está na conta… · levando as histórias (N/M) · tirando da conta as que você apagou · Não deu agora. Confira a internet e tente de novo. | Taking your stories to the account · Bringing the account stories · protecting the key with the code… · checking the code… · bringing what is already in the account… · taking the stories (N/M) · removing the ones you deleted · It did not work now. Check the internet and try again. |
| Escolher | ✋ Esta história mudou em dois aparelhos · Qual fica? · Deste aparelho · Do outro aparelho · A deste aparelho · A do outro aparelho · Ficar com as duas · Escolher depois · (outro aparelho) | ✋ This story changed on two devices · Which one stays? · This device · Other device · This device's · The other device's · Keep both · Choose later · (other device) |
| Desligar | ☁️ Desligar neste aparelho? · As histórias continuam neste aparelho e na conta; só param de ir e vir por aqui. Para ligar de novo, vai pedir o código de recuperação. · Desligar neste aparelho · Cancelar | ☁️ Switch off on this device? · The stories stay on this device and in the account; they just stop syncing here. To switch on again, it will ask for the recovery code. · Switch off on this device · Cancel |
| Selo | ✓ Tudo salvo na sua conta · ⏳ N aguardando a internet · ✋ N para escolher qual fica | ✓ Everything saved in your account · ⏳ N waiting for internet · ✋ N to choose which stays |
| Apagar tudo, 2ª tela | … As histórias guardadas na conta continuam lá. | … The stories kept in the account stay there. |

---

# v1.21.0 — Interruptores do RootifyONE

| Onde | PT | EN |
|---|---|---|
| Configurações → AssistONE | Desligado pela administração da SolverONE. | Turned off by the SolverONE administration. |
| Criar, ao tentar gerar | Criar com IA foi desligado pela administração da SolverONE. | Create with AI was turned off by the SolverONE administration. |

## Cofre de chaves (v1.22.0)

| Onde | Português (pt-BR) | English (en-US) |
|---|---|---|
| Campo trancado | 🔐 Guardado no cofre — abrir para ver ou mudar | 🔐 Saved in the vault — open to see or change |
| Painel · aberto | Cofre aberto neste aparelho. As chaves e os nomes das crianças ficam trancados com o seu PIN. | Vault open on this device. The keys and the children's names stay locked with your PIN. |
| Painel · trancar | 🔒 Trancar o cofre agora | 🔒 Lock the vault now |
| Painel · trancado | Cofre trancado. As chaves e os nomes das crianças só aparecem com o PIN. | Vault locked. The keys and the children's names only show with the PIN. |
| Painel · abrir | 🔓 Abrir o cofre | 🔓 Open the vault |
| Painel · sem PIN ainda | Suas chaves e os nomes das crianças ainda estão sem proteção neste aparelho. Crie um PIN para trancar tudo no cofre. | Your keys and the children's names are still unprotected on this device. Create a PIN to lock everything in the vault. |
| Painel · criar | 🔐 Criar o PIN agora | 🔐 Create the PIN now |
| Painel · vazio | Ao colar uma chave ou escrever o nome das crianças, o app pede para criar um PIN e tranca tudo num cofre neste aparelho. | When you paste a key or write the children's names, the app asks you to create a PIN and locks everything in a vault on this device. |
| Erro · trancado | O cofre de chaves está trancado. Digite o PIN para usar as chaves guardadas. | The key vault is locked. Type the PIN to use the saved keys. |
| Janela do PIN · motivo | O Contador quer usar as chaves e os nomes das crianças guardados no cofre. | Storyteller wants to use the keys and children's names saved in the vault. |
| Fila de voz · motivo | A fila de voz precisa das chaves e dos nomes guardados no cofre. | The voice queue needs the keys and names saved in the vault. |
| Link · explicação | As chaves de IA e os nomes das crianças ficam trancados no cofre de cada aparelho e não viajam neste link. Ele leva só a voz e os modelos escolhidos, para você não precisar escolher tudo de novo. | The AI keys and the children's names stay locked in each device's vault and do not travel in this link. It only carries the chosen voice and models, so you do not have to pick everything again. |
| Link · outro aparelho | No outro aparelho, depois de abrir o link, cole as chaves uma vez em Configurações: o app pede um PIN para trancá-las no cofre dele. | On the other device, after opening the link, paste the keys once in Settings: the app asks for a PIN to lock them in its vault. |
| Link antigo · aviso | Este é um link do tipo antigo: ele traz chaves de IA no endereço, e esse tipo de link não é mais gerado (…). As chaves vão para o cofre deste aparelho — vai pedir o PIN. | This is an old-style link: it carries AI keys in the address, and that kind of link is no longer generated (…). The keys go to this device's vault — it will ask for the PIN. |
| Link antigo · cofre trancado | Configurado, mas as chaves NÃO foram guardadas: o cofre continuou trancado. Abra o link de novo e digite o PIN. | Set up, but the keys were NOT saved: the vault stayed locked. Open the link again and type the PIN. |
| Cópia · explicação | …(as chaves de IA não vão: ficam no cofre). Os nomes das crianças vão, mas só dentro da parte embaralhada. | …(AI keys are left out: they stay in the vault). The children's names go, but only inside the scrambled part. |
| Cópia · sem nomes | Os nomes das crianças ficaram de fora desta cópia, porque o cofre continuou trancado. Eles seguem guardados no cofre deste aparelho. | The children's names were left out of this copy because the vault stayed locked. They remain saved in this device's vault. |
| Trazer cópia · nomes | Os nomes das crianças foram para o cofre. | The children's names went into the vault. |
| Trazer cópia · trancado | Os nomes das crianças que vinham na cópia NÃO foram trazidos: o cofre continuou trancado. Traga a cópia de novo e digite o PIN. | The children's names in the copy were NOT restored: the vault stayed locked. Restore the copy again and type the PIN. |
| Arquivo de voz | Este arquivo não tem senha: o cumprimento com os nomes das crianças não vai nele (os nomes só saem na cópia protegida). | This file has no password: the greeting with the children's names is not in it (names only leave in the protected copy). |
| Apagar tudo | …Apaga as histórias, os ajustes, os nomes das crianças e as contas de leitura… As chaves de IA ficam no cofre (valem também para os outros apps da SolverONE)… | …Erases the stories, settings, the children's names and reading counts… The AI keys stay in the vault (they also serve the other SolverONE apps)… |
| Apagar tudo · cofre trancado | Não apaguei nada: abra o cofre (PIN) para apagar também os nomes das crianças. | I erased nothing: open the vault (PIN) to erase the children's names too. |

## Cofre endurecido (v1.23.0)

| Onde | Português (pt-BR) | English (en-US) |
|---|---|---|
| Janela do PIN · motivo (abertura e volta ao app) | Digite o PIN para abrir o Contador. | Type the PIN to open Storyteller. |
| Painel · aberto | Cofre aberto neste aparelho. Ele tranca sozinho depois de 5 minutos sem uso e quando você sai do app (menos enquanto um trabalho está rodando). | Vault open on this device. It locks by itself after 5 minutes without use and when you leave the app (except while a job is running). |
| Aviso ao trancar sozinho | 🔒 Cofre trancado (sem uso) | 🔒 Vault locked (idle) |
| Campo da chave, cofre aberto | •••••••• (chave guardada) | •••••••• (key saved) |
| Botão mostrar | 👁 Mostrar a chave (pede o PIN) | 👁 Show the key (asks for the PIN) |
| Botão esconder | 🙈 Esconder a chave | 🙈 Hide the key |
| Janela do PIN · motivo de "Mostrar" | Digite o PIN para ver a chave. | Type the PIN to see the key. |

## Cofre sem brecha (v1.25.0)

| Onde | Português (pt-BR) | English (en-US) |
|---|---|---|
| Cabeçalho · cofre aberto (aria/título) | Cofre aberto — toque para trancar agora | Vault open — tap to lock now |
| Cabeçalho · cofre trancado | Cofre trancado — toque para abrir com o PIN | Vault locked — tap to open with the PIN |
| Ao digitar com o cofre aberto | ✓ guardado | ✓ saved |
| Ao apagar um campo | ✓ apagado do cofre | ✓ removed from the vault |
| Aviso (toast) | ✓ Guardado no cofre | ✓ Saved in the vault |
| Aviso (toast) · apagado | ✓ Apagado do cofre | ✓ Removed from the vault |
| Botão 👁 | Ver o que estou digitando | See what I am typing |
| Botão 🙈 | Esconder o que estou digitando | Hide what I am typing |
| Chave só de pontinhos | Isso é só a máscara da chave. Cole a chave de verdade. | That is just the key mask. Paste the real key. |
| Painel · Saiba mais | Saiba mais · quando o PIN é pedido | Learn more · when the PIN is asked |
| Painel · linhas | Ver `pintarPainelCofre()` (3 linhas: "Pede o PIN", "Não pede o PIN", "Tranca sozinho") | See `pintarPainelCofre()` (3 lines: "Asks for the PIN", "Does not ask for the PIN", "Locks by itself") |

## Digital no lugar do PIN (v1.26.0)

| Onde | Português (pt-BR) | English (en-US) |
|---|---|---|
| Janela do cofre · botão | 👆 Abrir com a digital | 👆 Open with fingerprint |
| Janela do cofre · separador | ou digite o PIN | or type the PIN |
| Janela do cofre · explicação | Toque no botão para usar a digital, ou digite o PIN. | Tap the button to use your fingerprint, or type the PIN. |
| Janela do cofre · digital falhou | Não deu certo com a digital. Tente de novo ou digite o PIN. | The fingerprint did not work. Try again or type the PIN. |
| Janela do cofre · digital perdida | A digital deste aparelho não vale mais. Digite o PIN (depois você pode ativar a digital de novo). | This device’s fingerprint is no longer valid. Type the PIN (you can turn the fingerprint on again afterwards). |
| Painel · oferta | Quer abrir o cofre com a digital, sem digitar o PIN? O PIN continua como reserva. | Want to open the vault with your fingerprint, without typing the PIN? The PIN stays as the backup. |
| Painel · botão ligar | 👆 Ligar a digital | 👆 Turn on the fingerprint |
| Painel · ligada | Digital ligada: o cofre abre com a digital. O PIN continua valendo como reserva. | Fingerprint on: the vault opens with your fingerprint. The PIN still works as the backup. |
| Painel · botão tirar | Tirar a digital | Turn off the fingerprint |
| Painel · aparelho sem digital | Para abrir com a digital, cadastre uma digital (ou o rosto) nas configurações do celular. | To open with your fingerprint, set up a fingerprint (or face) in your phone settings. |
| Aviso · ligou | ✓ Digital ligada. Na próxima vez é só tocar nela. | ✓ Fingerprint on. Next time just touch it. |
| Aviso · desligou | Digital desligada. Vale só o PIN. | Fingerprint off. Only the PIN works. |
| Aviso · sem digital | Este aparelho não tem digital cadastrada. | This device has no fingerprint set up. |
| Aviso · falhou | Não deu certo com a digital. Tente de novo. | The fingerprint did not work. Try again. |

> **v1.26.1:** os textos da digital (janela, pergunta "Quer abrir com a digital da próxima vez?", painel, avisos) passaram a morar no `cofre.js` 1.3.0 (`TX`, PT/EN), iguais em todos os apps. A tabela da 1.26.0 acima vale como histórico; o app não tem mais texto da digital.

## v1.27.0 — janelas e confirmações

| Onde | Português | English |
|---|---|---|
| Confirmação · título | Tem certeza? | Are you sure? |
| Confirmação · cancelar | Cancelar | Cancel |
| Confirmação · confirmar (padrão) | Confirmar | Confirm |
| Confirmação · apagar a voz de uma história / de todas | Apagar a voz · Apagar tudo | Delete voice · Delete all |
| Confirmação · apagar a história | Apagar | Delete |
| Confirmação · esvaziar a fila de voz | Tirar da fila | Remove |
| Confirmação · apagar a voz de uma história (texto) | Apagar a voz guardada de "…"? | Delete the saved voice of "…"? |
| Confirmação · apagar a história (texto) | Apagar "…" deste celular? | Delete "…" from this phone? |
| Confirmação · apagar toda a voz (texto) | Apagar TODA a voz guardada? As histórias continuam aqui; só a voz vai precisar ser gerada de novo. | Delete ALL the saved voice? The stories stay here; only the voice will need to be generated again. |
| Gaveta ☰ · nome para o leitor de tela | Menu | Menu |
| Tour · nome para o leitor de tela | Tour rápido | Quick tour |
| Pergunta ao fechar com texto digitado | Descartar o que você digitou? (Descartar / Continuar) | Discard what you typed? (Discard / Keep editing) |

> A pergunta "Descartar?" mora no `janela.js` (PT/EN); o app não tem texto dela. A lista de versões 1.27.0 está em PT e EN no `HISTORICO` do `app.js` (as versões antigas continuam só em português).

---

# v1.28.0 — Música de fundo

| Onde | PT | EN |
|---|---|---|
| Configurações, título | 🎶 Música de fundo | 🎶 Background music |
| Interruptor | Música de fundo · Animada na abertura, alegre enquanto escolhe a história e calminha, bem baixinho, enquanto a história é contada. | Background music · Lively at the opening, cheerful while choosing the story and calm, very soft, while the story is told. |
| Botão e volume | ⏭️ Trocar a música · Volume da música: N% | ⏭️ Change the music · Music volume: N% |
| Listas | Na abertura · Enquanto escolhe a história · Enquanto a história é contada | At the opening · While choosing the story · While the story is told |
| Tocando agora | 🎶 Tocando: Música — Autor (domínio público) · Música desligada. · Quietinha: a história terminou. Volta quando você mexer no app. · Começa no próximo toque na tela. | 🎶 Playing: Song — Author (public domain) · Music is off. · Quiet: the story ended. It comes back when you use the app. · Starts on the next tap on the screen. |
| Explicação | Músicas gravadas de verdade, só instrumentais, de domínio público (acervo FreePD, CC0): podem tocar em qualquer lugar, sem direitos autorais. Começa no primeiro toque na tela. Quando a história termina, a música some devagar para não acordar ninguém. | Real recorded music, instrumental only, in the public domain (FreePD library, CC0): it can play anywhere, with no copyright. It starts on the first tap on the screen. When the story ends, the music fades out slowly so it does not wake anyone. |
| Menu 👤 | 🎶 Música de fundo | 🎶 Background music |
| Botão 🎶 da história | Desligar a música de fundo · Ligar a música de fundo · 🎶 Música de fundo ligada · 🔇 Música de fundo desligada | Turn background music off · Turn background music on · 🎶 Background music on · 🔇 Background music off |

> Os nomes das músicas ficam no original (são nomes próprios das obras).

---

# v1.28.1 — Funciona sem internet

| Onde | PT | EN |
|---|---|---|
| Criar com IA sem internet (aviso) e erro de rede ao criar ou ao ler com voz de internet | Sem internet agora. As histórias do acervo e a voz do celular funcionam sem internet; criar com a IA e as vozes de internet voltam quando a conexão voltar. | No internet right now. The library stories and the phone voice work offline; creating with AI and internet voices come back when the connection is back. |
| Título da janela de erro ao criar | Sem internet 📡 | No internet 📡 |

---

# v1.29.0 — Sem AssistONE e sem anúncios (padrão do Bolinho de Chuva)

Nenhum texto novo para a pessoa: saíram textos. Saíram o cartão "💛 AssistONE" (AssistONE ativado, Abrir o AssistONE,
Recomeçar dicas), o item AssistONE dos menus ☰ e 👤, o balão, as dicas, o tour e a faixa de anúncios (ANÚNCIO, Fechar
anúncios). Mudou um texto:

| Onde | PT | EN |
|---|---|---|
| Configurações → Reduzir animações | Para as transições do app. | Stops the app transitions. |

---

# v1.29.1 — Central de IA com o nome novo

Nenhum texto novo na tela: só a linha da Novidades (PT/EN no `HISTORICO` do `app.js`).

---

# v1.30.0 — História em faixas (tocador)

Nenhuma história pública usa as faixas ainda; os textos abaixo só aparecem quando a primeira entrar.

| Onde | PT | EN |
|---|---|---|
| Novidades (`HISTORICO`) | duas linhas, PT e EN | idem |
| Tela da história, linha de estado, logo depois do play | abrindo a história… | (só PT, como os outros estados da tela: "lendo…", "pausado") |
| Aviso quando as faixas não tocam | Não consegui abrir as faixas desta história. Vou ler com a voz do aparelho. | I could not open the tracks of this story. I will read it with the device voice. |
| Texto da história em faixas | nome de quem fala, jeito ("sussurrando") e nome do efeito ("♪ sininho") | vêm da partitura da história, no idioma da história |

Pendência de idioma: os estados da tela de história ("lendo…", "pausado", "abrindo a história…", "fim da história 💜") estão só em português desde antes desta versão.

# v1.30.1 — Correções de segurança

| Onde | PT | EN |
|---|---|---|
| Novidades (`HISTORICO`) | três linhas, PT e EN | idem |
| Aviso quando o link de entrada não pôde ser conferido | Não deu para conferir este link de entrada. Abra o link de novo, com internet. | Could not check this sign-in link. Open the link again, with internet. |

Fora esse aviso, nenhum texto novo de tela: a pergunta "Conectar uma conta? Foi você que pediu?" já existia e só passa a aparecer em mais
casos. Os textos da janela do cofre vêm do master (`cofre.js` 1.6.1).

# v1.30.2 — Capa na tela bloqueada (história em faixas)

| Onde | PT | EN |
|---|---|---|
| Novidades (`HISTORICO`) | uma linha, PT e EN | idem |

Nenhum texto novo de tela.

# v1.31.0 — Primeira história em faixas ("O barulho no quintal")

| Onde | PT | EN |
|---|---|---|
| Novidades (`HISTORICO`) | duas linhas, PT e EN | idem |
| A história | só em português (texto e vozes) | não há versão em inglês |

Nenhum texto novo de tela.

# v1.32.1 — Música mais baixa e sem cortes, volume na história, 🎶 no topo

| Onde | PT | EN |
|---|---|---|
| Novidades (`HISTORICO`) | quatro linhas, PT e EN | idem |
| História, logo abaixo do botão 🎶 | Volume da música: N% | Music volume: N% (o mesmo texto das Configurações, já no `diretrizes-config.js`) |
| Botão 🎶 do topo, nome para leitor de tela | Desligar a música de fundo · Ligar a música de fundo | Turn background music off · Turn background music on |
| Botão 🎶 do topo e da história, dica | Música de fundo | Background music |
| Aviso ao tocar no 🎶 do topo | 🎶 Música de fundo ligada · 🔇 Música de fundo desligada | 🎶 Background music on · 🔇 Background music off (os mesmos do botão da história) |

Nenhum texto novo de tradução: todos já existiam no botão 🎶 da história e nas Configurações.

# v1.32.2 — Volume da música: Automático, Manual e Desligada

| Onde | PT | EN |
|---|---|---|
| Novidades (`HISTORICO`) | cinco linhas, PT e EN | idem |
| História (logo abaixo do botão 🎶) e Configurações → 🎶 Música de fundo: as três posições | Automático · Manual · Desligada | Automatic · Manual · Off |
| As três posições, nome do grupo para leitor de tela | Volume da música | Music volume |
| Abaixo das três posições, no Automático | Volume da música: automático | Music volume: automatic |
| Abaixo das três posições, no Manual | Volume da música: N% (o de antes) | Music volume: N% |

Os textos novos estão no `app.js` (`Musica.pintar`, com `T('pt','en')`); nada novo no `diretrizes-config.js`.

Nome do livro em destaque na história em capítulos: nenhum texto novo de tela. A linha nova mostra o nome do livro como
ele está na história; a linha miúda só deixou de repetir esse nome ("capítulo N de M · …", o texto de antes).

# v1.32.3 — A voz do aparelho não respondeu

| Onde | PT (Brasil) | EN (EUA) |
|---|---|---|
| Aviso, título | 🔇 A voz deste aparelho não respondeu | 🔇 The voice on this device did not respond |
| Aviso, explicação | O site pediu para o aparelho ler e ele não falou nada. Não é defeito da história: falta a voz em português neste aparelho, ou o navegador travou a voz. | The site asked this device to read and it said nothing. The story is fine: this device has no Portuguese voice, or the browser got its voice stuck. |
| Passo 1 | Feche o navegador de vez, abra de novo e toque em Tentar de novo. | Close the browser completely, open it again and tap Try again. |
| Passo 2 | Se continuar mudo: nas Configurações do aparelho, procure conversão de texto em voz, toque em Reproduzir e veja se sai som. Se não sair, instale ou atualize os Serviços de Fala do Google e baixe a voz Português (Brasil). | If it stays silent: in the device Settings, look for text-to-speech, tap Play and check for sound. If there is none, install or update Speech Services by Google and download the Portuguese (Brazil) voice. |
| Lugar salvo | Seu lugar na história ficou salvo. | Your place in the story is saved. |
| Botões | Tentar de novo · Testar a voz · Fechar | Try again · Test the voice · Close |
| Estado na história | a voz do aparelho não respondeu | the device voice did not respond |

# v1.32.4 — Três histórias gravadas com a voz gratuita

Nenhum texto novo de tela. Só as duas linhas das Novidades da versão (`HISTORICO` no `app.js`):

| Onde | PT (Brasil) | EN (EUA) |
|---|---|---|
| Novidades, linha 1 | Novo: três histórias do acervo agora vêm gravadas, com narrador, uma voz para cada personagem, sons e música: “A Nuvem que Dormiu no Quintal”, “O Mistério dos Biscoitos que Sumiam” e “O Rio do Regador e a Teia da Sombra”. É só abrir e tocar, sem baixar voz nenhuma | New: three stories from the collection now come recorded, with a narrator, a voice for each character, sounds and music: “A Nuvem que Dormiu no Quintal”, “O Mistério dos Biscoitos que Sumiam” and “O Rio do Regador e a Teia da Sombra”. Just open and play, no voice to download |
| Novidades, linha 2 | É um teste com vozes gratuitas, para ouvir e dizer se vale gravar as outras histórias | This is a trial with free voices, so you can listen and say whether the other stories should be recorded too |

Nome de quem fala em cada história (vem da partitura, só em português, como o texto das histórias): Narrador, Vento,
Nuvem, Galinha, Cachorro, Gato, Menina; Vovó Nilda, Manu; Formiga, Abelha, Vagalume, Cigarra, Cupins, Chefe dos
gafanhotos. Nome dos sons: vento, grilos, chuva, magia, passos, passarinhos, coração batendo, água correndo.

# v1.33.0 — O app passa a se chamar Gera Sonhos

| Onde | PT (Brasil) | EN (EUA) |
|---|---|---|
| Nome do app (topo, capa do Início, menu ☰, Sobre, app instalado, tela bloqueada) | Gera Sonhos | Gera Sonhos (o nome em inglês ainda vai ser escolhido pelo dono) |
| Subtítulo (capa do Início, menu ☰, Sobre) | O contador de histórias | The storyteller |
| Aba do navegador | Gera Sonhos · O contador de histórias | Gera Sonhos · The storyteller |
| Descrição do app instalado | O contador de histórias: histórias de dormir, contadas e narradas em voz alta | (só em português, como antes) |
| Voz guardada de outro app | Este arquivo não é uma voz guardada do Gera Sonhos. | This file is not a Gera Sonhos saved voice. |
| Novidades, linha 1 | O app agora se chama Gera Sonhos, o contador de histórias. O nome novo aparece colorido no topo, na capa do Início e no menu | The app is now called Gera Sonhos, the storyteller. The new name shows in colour at the top, on the Home cover and in the menu |
| Novidades, linha 2 | Tudo o que você já tem continua igual: histórias, vozes guardadas e ajustes | Everything you already have stays the same: stories, saved voices and settings |

Cores do nome: "Gera" dourado; "Sonhos" letra a letra em rosa, laranja, amarelo, verde, azul e lilás. No tema claro,
as mesmas cores mais escuras.
