# B · História do acervo (`historias.json`)

[← Índice](1-indice.md)

A lista de histórias que vêm com o app. O aparelho baixa o arquivo e junta com as histórias da pessoa (quando o ajuste
"carregar do GitHub" está ligado, que é o padrão).

**Tamanho:** 36 histórias hoje (220 KB); estimativa de 150 em 3 anos (cerca de 1 MB). O arquivo é lido inteiro, uma vez
por abertura, como hoje.
**Acesso:** qualquer pessoa lê (arquivo público do site). Só a equipe muda, por pull request no repositório.

| Campo | O que guarda | Dado de pessoa? | Como é hoje (fato) | Situação (proposta) |
|---|---|---|---|---|
| id da história (`id`) | identificador, ex.: `h_23_...` | não | existe | fica como está |
| `titulo`, `texto`, `idade`, `tema`, `personagens`, `serie`, `ordem`, `criadaEm`, `origem` | o conteúdo da história | **a conferir** (pergunta 3): a regra do acervo é não ter nome real de criança, mas ninguém conferiu nome por nome | existem | ficam como estão. Na história em faixas, o `texto` continua completo: é o que o app lê se as faixas não abrirem |
| pasta das faixas (`faixas`) | caminho da pasta, ex.: `faixas/h_40_o-barulho-no-quintal/` | não | não existe | falta hoje: campo novo. Vazio = história comum |
| `capa` | caminho da imagem de capa | não | não existe (só um emoji por tema) | falta hoje: campo novo (fatia 1 mostra a capa dentro da história; fatia 2, nos cartões) |
| no aparelho: `leituras`, `favorita`, `lida`, `ouvidaEm` | o uso de quem ouve | sim (hábito de quem usa; fica no aparelho e, com a conta ligada, na conta da pessoa) | existem | ficam como estão |
| no aparelho: `posFrase`, `frasesTotal` | onde a pessoa parou e o total | sim (idem) | existem, contados em frases | ficam os mesmos campos; na história em faixas contam **segundos** (parou em / duração). Assim o "Continuar" do Início, o "parou em X%" e a conta seguem funcionando sem campo novo. Se as faixas não abrirem, o leitor comum começa do início |

Nenhum dado de hoje some. Quem já tem a história no aparelho recebe os campos novos na próxima abertura (hoje o app só
acrescenta histórias novas; a fatia 1 passa a completar `faixas` e `capa` nas que já existem). **Retirada:** se o acervo
deixar de trazer as faixas de uma história, o aparelho também deixa, e ela volta a ser uma história comum.

## Perguntas em aberto

1. **Peso no repositório.** Hoje: o site tem 20 MB de músicas. Proposta: cada história em faixas pesa cerca de 5 MB
   (6 minutos); 36 histórias dariam uns 180 MB. O GitHub Pages aceita site de até 1 GB (limite conferido de memória, não
   na página deles), e cada fala refeita regrava o arquivo de vozes inteiro no histórico do repositório. Recomendo
   começar com 3 a 5 histórias, medir, e só então decidir o acervo inteiro (ou guardar os sons fora do repositório).
2. **Aprovar antes de publicar.** Hoje: o que entra no `historias.json` aparece para todos na hora. Num site aberto, sem
   login, esconder um cartão **não protege nada**: o arquivo continua público. Proposta: a história nova fica **fora do
   site** (numa página privada, como o piloto) até o Marcelo ouvir e dizer "aprovado"; só então entra no `main`.
   Recomendo sim (é a regra que o Kids já usa para música: "o Marcelo ouve antes de entrar").
3. **Quais histórias podem ganhar faixas (achado da revisão).** Fato: das 36 histórias do acervo, a maioria usa
   personagens de filmes e jogos (Shrek, Elsa, Judy Hopps, Sonic, Mario...). Em texto já é um risco; em voz gravada e com
   capa ilustrada, é maior. Há também nomes com jeito de pessoa ("João Alves", "Lívia (Lili)", "Helena (Lelê)") que só o
   Marcelo sabe dizer se são inventados. Proposta: **só ganha faixas a história com personagens próprios** (hoje: "A
   Turma do Farol Velho", "Os 4 Amigos Insetos", "A Ponte de Vagalumes", "O Mistério dos Biscoitos que Sumiam", "A Nuvem
   que Dormiu no Quintal" e as novas), e o Marcelo confirma os nomes. Recomendo assim.
4. **Teto no aparelho.** Hoje: a gaveta de músicas nunca é limpa. Cada história ouvida guarda uns 5 MB, para sempre.
   Proposta: guardar no máximo as 10 últimas histórias ouvidas (fatia futura). Recomendo fazer antes de o acervo em
   faixas passar de 10 histórias.
