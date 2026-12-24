# Ficha: histórias particulares da conta (v1.32.0)

Pedido do dono (24/Dez/2026): o livro dele em capítulos, produzido em faixas, **dentro do app**, mas particular: fica "na
minha nuvem de forma privada". Tem de ser genérico ("como se eu fosse um usuário"): hoje só a conta dele tem conteúdo.
Etapas 0 a 3 aprovadas por ele no mesmo dia. Ideia maior (comunidade, público/particular): ideia 66 do `frentes`.

## O que é
Uma conta SolverONE pode ter uma **pasta particular** no depósito fechado `contador-particular` do servidor da plataforma.
Quem entra com essa conta vê as histórias dela no Acervo, com cadeado, e ouve em faixas. Ninguém mais vê nem baixa.

## Onde o dado mora
- Depósito `contador-particular` (Supabase Storage, fechado). Caminho: `<id da conta>/acervo.json` e
  `<id da conta>/<pasta da história>/` com `partitura.json` (formato `partitura/1`), `vozes.mp3`, `efeitos.mp3`,
  `musica.mp3` e, se houver, a capa.
- `acervo.json`: `{ "historias": [ { id, titulo, texto, idade, tema, serie, ordem, criadaEm, pasta } ] }`.
- Regra do servidor: conta autenticada lê só o que está na pasta com o próprio id. Ninguém escreve pelo app.
- No aparelho: as histórias particulares entram na lista com `particular: <id da conta>` e `pasta`. Nada disso vai para o
  repositório nem para `historias.json`.

## Regras
- **RN-P1** Só aparece para quem está logado na conta dona da pasta. Sem login, o app não pergunta nada ao depósito.
- **RN-P2** Conta sem pasta: nada aparece e nenhum erro é mostrado.
- **RN-P3** Ao sair da conta ou trocar de conta, as histórias particulares da conta anterior somem do aparelho.
- **RN-P4** O áudio toca direto do depósito, por endereços assinados de curta duração pedidos com a credencial da pessoa.
  A regra de segurança da página (`media-src`) libera só o endereço do servidor da plataforma.
- **RN-P5** Se as faixas não abrirem (sem internet, por exemplo), vale a RN-11: o leitor comum lê o texto.
- **RN-P6** Exceção à RN-14, aprovada pelo dono em 24/Dez/2026: áudio gerado na ElevenLabs pode tocar no app **somente
  como conteúdo particular da conta de um adulto**, nunca no acervo público. O pedido de aprovação à ElevenLabs segue.
- **RN-P7** A história particular mostra o selo "🔒 Só você" no cartão; a série dela também.

## Critérios de aceite
- **CA-P1** Dado que estou logado numa conta com pasta, quando abro o Acervo, então a série particular aparece com os
  capítulos em ordem e o selo "Só você".
- **CA-P2** Dado que não estou logado, quando abro o app, então nenhuma história particular aparece e nenhum pedido é
  feito ao depósito.
- **CA-P3** Dado que estou logado numa conta sem pasta, então nada aparece e não há erro na tela.
- **CA-P4** Dado um capítulo particular, quando toco para ouvir, então as três faixas tocam juntas a partir do depósito
  (endereços assinados) e o texto aparece com quem fala.
- **CA-P5** Dado que saio da conta, então as histórias particulares somem da lista e do que o aparelho guarda.
- **CA-P6** Dado que a partitura não abre, então o capítulo abre no leitor comum, com o texto.
- **CA-P7** O pedido da lista leva a credencial da pessoa e vai só para a pasta com o id da conta dela.
- **CA-P8** A página libera mídia só do próprio site, de `blob:`/`data:` e do servidor da plataforma.
- **CA-P9** Nada do livro particular está no repositório: `historias.json` e `faixas/` não mudam nesta versão.

## Fora desta versão
Ouvir o particular sem internet; o botão "Tornar pública"; a pessoa enviar histórias para a própria pasta pelo app;
pasta particular para planos pagos de outras pessoas; comunidade de histórias.

## Arquivos da fatia
`particular.js` (novo), `faixas.js` (aceita um resolvedor de endereços), `app.js` (ligações: lista, leitor, selo, porta
da conta, histórico), `index.html` (script e `media-src`), `sw.js` (lista e versão), `teste/particular.js` (novo),
`ARQUITETURA.md`, `PENDENCIAS.md`, `docs/specs/README.md`. Servidor: depósito e regra de leitura (migração registrada
em `supabase/contador-particular.sql`).
