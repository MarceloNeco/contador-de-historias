# C · Partitura e arquivos de faixa (`faixas/<id da história>/`)

[← Índice](1-indice.md)

Uma pasta por história em faixas. A partitura diz em que segundo entra cada fala (e quem fala), cada efeito e a música.
O app só obedece.

**Tamanho:** 0 pastas hoje. Por história de 6 minutos: partitura ~15 KB (umas 80 falas), vozes ~2,9 MB (MP3 mono
64 kbps), efeitos ~2,2 MB (MP3 48 kbps), capa ~170 KB; a música pode ser uma das que o app já tem (0 MB a mais). Em 3
anos, estimativa de 60 histórias em faixas: cerca de 320 MB.
**Acesso:** qualquer pessoa lê (arquivos públicos do site). Só a equipe muda, por pull request.

| Campo | O que guarda | Dado de pessoa? | Como é hoje (fato) | Situação (proposta) |
|---|---|---|---|---|
| `formato` | versão do formato: `partitura/1` | não | não existe | falta hoje. O app recusa formato que não conhece e lê a história do jeito comum |
| id da história (`id`) | o mesmo id do `historias.json` | não | não existe | falta hoje |
| `titulo`, `duracao` | título e duração em segundos | não | não existem | faltam hoje |
| `vozes` | lista de papéis: papel → nome que aparece na tela (ex.: `narrador` → "Narrador") | não (personagens inventados) | hoje há uma voz só por história | falta hoje |
| `faixas.vozes` | `arquivo` e a lista de falas: começo (`t`), fim (`fim`), papel (`quem`), `texto`, jeito (ex.: sussurrando) | não | hoje a fala é lida na hora, frase a frase | falta hoje |
| `faixas.efeitos` | `arquivo` e a lista de sons: começo, fim e nome (ex.: "motor chegando") | não | hoje: marcas `[som:chuva]` no texto, som feito no código; o som entra entre duas falas (os de ambiente seguem alguns segundos por baixo da voz) | falta hoje. As marcas `[som:...]` continuam valendo no leitor comum |
| `faixas.musica` | `arquivo` (da pasta ou de `musicas/`), começo, fim e se repete | não | hoje: módulo `Musica`, uma música calma sorteada da lista | falta hoje. Na história em faixas vale a música da partitura; a do módulo `Musica` fica calada |
| `producao` | como foi feita: fornecedor, voz de cada papel, data. O app não lê | não | não existe | falta hoje (para refazer uma fala sem refazer tudo) |
| arquivos `vozes.mp3`, `efeitos.mp3`, música, `capa.jpg` | o som de cada faixa e a capa | não | não existem | faltam hoje |

**Regras do formato.** Tempos em segundos, medidos (nunca digitados). O volume de cada faixa já vem acertado no arquivo
(medido por ferramenta); o app só multiplica pelos ajustes da pessoa. A música abaixa sozinha enquanto alguém fala: é o
app que faz, lendo os tempos das falas. A faixa de vozes manda no tempo; as outras se acertam por ela.

## Perguntas em aberto

5. **ElevenLabs e app de criança (achado de 23/12/2026).** Hoje: o piloto foi gerado na ElevenLabs. Fato, na política
   de uso proibido dela (elevenlabs.io/use-policy, atualizada em 09/10/2026, item 1): "Apps, products, or experiences
   directed at individuals under 18 are prohibited", salvo se a ElevenLabs avaliar e aprovar por escrito. Proposta:
   **nada gerado na ElevenLabs entra no app sem essa aprovação por escrito**; o Marcelo pede a aprovação (texto do pedido
   em `docs/pedido-elevenlabs.md`). Enquanto isso, a primeira história pode sair com as vozes abertas do SonarONE
   (Kokoro, que já está aprovado para o Kids). Recomendo pedir a aprovação e, em paralelo, testar as vozes abertas.
   **Respondida em 24/12/2026: "quero as 2 opções".** O pedido vai pelo suporte da ElevenLabs (ela não publica canal
   próprio); o piloto B com vozes abertas está feito (`docs/piloto-faixas/`).
6. **Efeitos e música da ElevenLabs.** Fato (termos do ElevenCreative e do Eleven Music): efeito sonoro não pode ser
   distribuído como arquivo isolado, e música não pode virar biblioteca para terceiros baixarem. Proposta: a música vem
   das de domínio público que o app já tem (pasta `musicas/`, FreePD) ou de uma composta pelo SonarONE; os efeitos vêm de
   acervo de domínio público ou de motor aberto. Recomendo assim, mesmo se a ElevenLabs aprovar as vozes.
7. **Capa.** Hoje: a capa do piloto foi gerada pela plataforma da ElevenLabs, e cai na mesma política. Proposta: pedir
   as capas ao Pixel (motor de imagem da plataforma), no estilo "livro infantil ilustrado" que o Marcelo escolheu.
   Recomendo sim.
8. **iPhone, com a tela apagada (achado da revisão).** Fato: a sincronia das três faixas só foi medida no Chromium.
   No iPhone, com a tela apagada, o navegador pode calar o som que passa pelo ajuste de volume (WebAudio) e parar o
   relógio que acerta as faixas. O que já foi feito: as vozes tocam direto, fora do WebAudio, para a história não parar;
   o pior caso é a música e os efeitos sumirem com a tela apagada. Proposta: **testar num iPhone, com a tela apagada,
   antes de publicar a primeira história**; se falhar, as três faixas viram um arquivo só para o iPhone. Recomendo assim.
