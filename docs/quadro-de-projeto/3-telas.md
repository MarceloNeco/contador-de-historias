# 3 · Telas (protótipo)

[← Índice](1-indice.md)

## Protótipo principal

- **Piloto para ouvir, "O barulho no quintal"** (23/12/2026, conta Brazino, privado):
  https://claude.ai/artifact/2B7sD2YzzMbSWtzNMou4Sc
  Uma cena de 78 segundos: capa, botão de ouvir, a partitura em três raias com agulha, volume por faixa e o texto
  acompanhando com o nome de quem fala. Vozes, efeitos, música e capa da ElevenLabs (versão A).
- **Piloto B, vozes abertas** (24/12/2026, conta Brazino, privado):
  https://claude.ai/artifact/7A1RrWEy1VnE21fBTP6vem
  A mesma cena, 65 segundos, só com material aberto: vozes do Kokoro, efeitos CC0, música do acervo do app, capa
  desenhada em código. Novidade: o texto acende palavra por palavra. Receita e créditos em `docs/piloto-faixas/`.

## Em validação

| Pedaço | O que estamos validando | Data | Situação |
|---|---|---|---|
| Piloto para ouvir | O padrão agrada ao ouvido do Marcelo? (5 vozes, altura da música e dos efeitos, capa) | 23/12/2026 | aprovado pelo ouvido do Marcelo em 24/12/2026 ("as duas são muito boas") |
| Piloto B (vozes abertas) | As três vozes adultas do Kokoro, com o tom mudado para as crianças, servem? Qual diferença para a versão A o Marcelo aceita? | 24/12/2026 | aprovado em 24/12/2026. Decisão: os dois caminhos ficam (vozes abertas valem já e servem de reserva se faltar crédito; ElevenLabs entra com a aprovação dela por escrito) |
| Texto acendendo palavra por palavra | Ajuda a criança a ler junto, ou distrai? | 24/12/2026 | em validação, só no piloto B. Não está no app |
| História em faixas dentro do app | O tocador obedece à partitura dentro da tela de história de hoje (mesmos botões, texto acompanhando, capa no alto)? | 23/12/2026 | construído na fatia 1, sem história pública; em validação |

## Já decidido

- 23/12/2026: capa no estilo livro infantil ilustrado.
- 23/12/2026: só a conta do Marcelo gera; todos ouvem a história pronta, sem login.
- 23/12/2026: começar pela central `linkone` e avisar o SonarONE.
- 24/12/2026: "quero as 2 opções": pedir a aprovação da ElevenLabs e, ao mesmo tempo, fazer a versão com vozes abertas.

## Descartado

Nada ainda.

## O que há no protótipo hoje

| Grupo | Quantas telas |
|---|---|
| Ouvir uma história em faixas (piloto A e piloto B) | 2 |

**Diferença combinada entre o piloto e o app.** No app não há três barras de volume por faixa nem a partitura
desenhada: valem os ajustes que já existem ("Efeitos durante a leitura", "Música de fundo" e os volumes), para a tela de
história continuar igual à de hoje. O que vale e o que não vale dos controles de hoje está na página 0, item 3. Se o Marcelo quiser a partitura desenhada no app, vira fatia nova.
