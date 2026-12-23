# 1 · Quadro de projeto: história em faixas (índice)

**A ordem do trabalho:** 0 · Para que serve → 1 · Esquema de dados → 2 · Fluxo de dados → **3 · Telas (protótipo) ← estamos aqui** → 4 · Construir

Quadro do épico "história em faixas" do Contador de Histórias, aberto em 23/12/2026 a pedido do Marcelo. Ele cobre só o
que muda: o resto do app fica como está (página G). Em que pé está: 2 arquivos de dados novos e 3 campos novos numa
linha que já existe; 8 perguntas em aberto (páginas B e C); revisado por quem não escreveu em 23/12/2026, com 10
achados, todos tratados (página F); o Marcelo
respondeu 4 perguntas em 23/12 e disse "pode andar adiante, depois eu ouço": a fatia 1 (o tocador) foi construída sem
nenhuma história pública, e o piloto para ouvir continua **em validação** (página 3).

**Legenda das cores (sempre com o texto junto):** fica como está · hoje em mais de um lugar: vira um só · falta hoje, ou
está escondido no código · sai.

| Página | O que há nela |
|---|---|
| [0 · Para que serve](0-para-que-serve.md) | para que serve, para quem, o que precisa fazer, o que fica de fora |
| 1 · Esquema de dados: índice | esta página |
| [A · Mapa das chaves](A-mapa-das-chaves.md) | como a história aponta para a pasta de faixas e a partitura |
| [B · História do acervo](B-historia-do-acervo.md) | a linha da história no `historias.json` e os 3 campos novos |
| [C · Partitura e arquivos de faixa](C-partitura.md) | o arquivo que comanda tudo e os arquivos de som e de capa |
| [D · Escondido no código](D-escondido-no-codigo.md) | o que hoje é lista ou número dentro do código |
| [E · Ideias de fora](E-ideias-de-fora.md) | o que vale aproveitar de outros produtos |
| [F · Revisão](F-revisao.md) | quem revisou, o que achou e o que foi corrigido |
| [G · Consulta: como o app é hoje](G-como-e-hoje.md) | fatos da versão 1.29.1, antes deste épico |
| [2 · Fluxo de dados](2-fluxo-de-dados.md) | por onde entra, o que o app faz, onde fica e onde aparece |
| [3 · Telas (protótipo)](3-telas.md) | o piloto para ouvir e os pedaços em validação |

**Tabelas de A a Z** (o app não tem banco para isto; cada "tabela" é um arquivo publicado com o site):
- História do acervo (`historias.json`): página B
- Partitura (`faixas/<id da história>/partitura.json`): página C
- Arquivos de faixa (vozes, efeitos, música e capa): página C

**Campos que toda tabela deveria ter:** não aplicável hoje: não há banco nem dado de pessoa nestes arquivos; a versão do
formato (`formato`) faz o papel de controle.
