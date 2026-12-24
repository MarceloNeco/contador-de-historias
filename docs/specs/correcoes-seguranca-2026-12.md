# Ficha: correções de segurança de dezembro de 2026

Origem: recado da frente de Segurança (`frentes/recados/2026-12-23-de-seguranca-para-contador-de-historias.md`), itens
A5, M7, M11 e M13. O dono disse "sim, pode" em 24/12/2026. O detalhe de cada fraqueza fica só no arquivo privado da
Segurança; aqui está só **o que o app passa a fazer**.

## Regras

- **RN-1 (A5).** `cofre.js` é cópia idêntica do master do `rootify-one` (hoje 1.6.1). Nunca se edita a cópia.
- **RN-2 (M7).** A regra de conteúdo (CSP) do `index.html` só libera, de fora, os endereços que o app usa de verdade. Para
  a leitura de foto (Tesseract), libera só as pastas da biblioteca, nunca o serviço de bibliotecas inteiro.
- **RN-3 (M11).** Quando a pessoa pede um link de entrada (criar conta, esqueci a senha), o aparelho anota **o e-mail
  pedido e a hora**. Um link que chega só entra sozinho se for **daquele e-mail** e o pedido tiver **menos de 1 hora**.
  Em qualquer outro caso (outro e-mail, pedido velho, pedido sem e-mail, como o do Google, ou nenhum pedido), o app
  pergunta "Conectar uma conta? Foi você que pediu?" mostrando o e-mail, e só conecta com o "Sim, sou eu".
  **De quem é o link, quem diz é o servidor** (o app pergunta a ele antes de decidir e antes de mostrar o e-mail): o
  e-mail escrito dentro do link não vale, porque qualquer um escreve o que quiser lá. Se o servidor não responder ou
  recusar o link, nada conecta e o app pede para abrir o link de novo, com internet.
- **RN-4 (M13).** No rascunho do SQL (`supabase/contador-de-historias-v1.sql`, ainda não rodado), a função que conta o
  que mudou no acervo devolve, do que não está publicado, só o identificador, o aviso "não publicada" e a data da
  mudança (o aparelho precisa dela para saber de onde continuar). O que nunca chegou a ser publicado (em revisão,
  recusado) nem aparece. A função de anonimizar e o registro dela continuam no
  rascunho: só passam a existir no banco quando o SQL rodar (revisão + "pode rodar o SQL do Contador").

## Critérios de aceite (teste: `teste/seguranca.js`)

- **CA1.** `cofre.js` declara a versão 1.6.1 ou maior.
- **CA2.** Na CSP não há `https://cdn.jsdelivr.net` nem `https://unpkg.com` sem pasta, nem endereço que o app não usa.
- **CA3.** Os endereços de onde a leitura de foto baixa a biblioteca continuam liberados pela CSP.
- **CA4.** Pedido de link para o e-mail A há menos de 1 hora + link do e-mail A: entra sozinho.
- **CA5.** Pedido para o e-mail A + link do e-mail B: não entra; pergunta. "Não fui eu" não conecta; "Sim, sou eu" conecta.
- **CA6.** Pedido para o e-mail A há mais de 1 hora + link do e-mail A: pergunta.
- **CA7.** Pedido no formato antigo (só a hora) ou sem e-mail (Google): pergunta.
- **CA8.** Sem pedido nenhum: pergunta (como já era).
- **CA9.** No rascunho do SQL, `conta_acervo_mudancas` não devolve nenhum dado de história não publicada além do
  identificador, de `publicada` e de `atualizado_em`.

- **CA10.** Link que diz ser do e-mail A, mas o servidor diz que é de B: não entra, e a pergunta mostra B. Link que o
  servidor recusa: não entra nem pergunta.
- **CA11.** Pedido com hora no futuro (relógio do aparelho mexido): pergunta.

## Arquivos desta fatia

`cofre.js` (cópia do master), `index.html` (só a linha da CSP e o comentário dela), `app.js` (`marcarPedido`,
`lerRetorno`, `HISTORICO`), `supabase/contador-de-historias-v1.sql`, `teste/seguranca.js`, `sw.js` e
`diretrizes-config.js` (versão), `ARQUITETURA.md`, `PENDENCIAS.md`, `TEXTOS-NOVOS-contador-de-historias.md`.

## Histórico

- 24/12/2026: ficha criada.
- 24/12/2026: **revisão independente** (uma rodada, por quem não construiu). Veredito: "pode publicar depois de corrigir
  o item grave". Achados e destino: (1) grave: o e-mail comparado e mostrado vinha de dentro do link, que qualquer um
  forja → agora quem diz é o servidor (RN-3, CA10); (2) hora do pedido no futuro era aceita → CA11; (3) dois testes
  ainda descreviam o cofre antigo → ajustados; (4) dois testes podiam passar sem provar nada → apertados; (5) o acervo
  ainda avisava do que nunca foi publicado → RN-4, CA9. Conferiu e achou certo: cofre idêntico ao master e sem quebra
  nas chamadas do app; CSP provada num navegador de verdade; SQL com as 15 colunas na ordem e no tipo certos. Ficou de
  fora: Firefox e Safari, e o banco de verdade (nenhum SQL foi rodado). Observação aceita: a entrada pelo Google agora
  sempre pergunta "Foi você que pediu?"; fechar essa janela sem responder não conecta.
