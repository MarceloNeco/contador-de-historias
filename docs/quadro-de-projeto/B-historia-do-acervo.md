# B · História do acervo (`historias.json`)

[← Índice](1-indice.md)

A lista de histórias que vêm com o app. Todo aparelho baixa o arquivo e junta com as histórias da pessoa.

**Tamanho:** 36 histórias hoje (220 KB); estimativa de 150 em 3 anos (cerca de 1 MB). O arquivo é lido inteiro, uma vez
por abertura, como hoje.
**Acesso:** qualquer pessoa lê (arquivo público do site). Só a equipe muda, por pull request no repositório.

| Campo | O que guarda | Dado de pessoa? | Como é hoje (fato) | Situação (proposta) |
|---|---|---|---|---|
| id da história (`id`) | identificador, ex.: `h_23_...` | não | existe | fica como está |
| `titulo`, `texto`, `idade`, `tema`, `personagens`, `serie`, `ordem`, `criadaEm`, `origem` | o conteúdo da história | não (nomes inventados; regra do acervo público) | existem | ficam como estão. Na história em faixas, o `texto` continua completo: é o que o app lê se as faixas não abrirem |
| pasta das faixas (`faixas`) | caminho da pasta, ex.: `faixas/h_40_o-barulho-no-quintal/` | não | não existe | falta hoje: campo novo. Vazio = história comum |
| `capa` | caminho da imagem de capa | não | não existe (só um emoji por tema) | falta hoje: campo novo (fatia 1 mostra a capa dentro da história; fatia 2, nos cartões) |
| `previa` | sim/não: escondida até o Marcelo aprovar | não | não existe | falta hoje: campo novo, na fatia 3 |

Nenhum dado de hoje some. Quem já tem a história no aparelho recebe os campos novos na próxima abertura (hoje o app só
acrescenta histórias novas; a fatia 1 passa a completar `faixas` e `capa` nas que já existem).

## Perguntas em aberto

1. **Peso no repositório.** Hoje: o site tem 20 MB de músicas. Proposta: cada história em faixas pesa cerca de 5 MB
   (6 minutos); 36 histórias dariam uns 180 MB. Recomendo começar com 3 a 5 histórias, medir, e só então decidir o
   acervo inteiro.
2. **Prévia antes de publicar.** Hoje: o que entra no `historias.json` aparece para todos na hora. Proposta: história
   nova entra como prévia, só o Marcelo vê, e aparece para todos depois do "aprovado" dele. Recomendo sim (é a regra que
   o Kids já usa para música: "o Marcelo ouve antes de entrar").
