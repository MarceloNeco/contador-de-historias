# D · Escondido no código

[← Índice](1-indice.md)

O que hoje é lista ou número dentro do `app.js` e toca neste épico. Nada disto muda na fatia 1; fica anotado.

| O quê | Onde | Proposta |
|---|---|---|
| Lista dos efeitos que a IA pode pedir (`chuva`, `vento`, `mar`...) e a receita de cada som | módulo `Som` (`receitas`, `pontuais`) e o pedido à IA em `gerarHistoria` | fica como está no leitor comum; na história em faixas o efeito é arquivo |
| Lista das músicas de cada momento e o volume de cada momento | módulo `Musica` (`LISTA`, `NIVEL`) | fica como está; a partitura pode apontar para um arquivo de `musicas/` |
| Quanto a música abaixa quando alguém fala, na história em faixas | `faixas.js` (um número só) | novo; se o Marcelo quiser mexer, vira ajuste |
| Quanto os ajustes "Volume dos efeitos" (padrão 35) e "Volume da música" (padrão 60) pesam nas faixas | `faixas.js` | novo: o padrão do ajuste toca a faixa como ela foi produzida |
