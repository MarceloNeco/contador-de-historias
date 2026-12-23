# 2 · Fluxo de dados

[← Índice](1-indice.md)

**Entrada (produção, fora do app).** A equipe escreve o roteiro (quem fala o quê) → gera as falas, uma por vez, com a
voz de cada papel → escolhe música e efeitos → a ferramenta mede os tempos e os volumes e monta `partitura.json`,
`vozes.mp3` e `efeitos.mp3` → a pasta `faixas/<id da história>/` e a linha no `historias.json` entram por pull request.
Nenhum dado de pessoa entra: o acervo é público e só tem nomes inventados.

**No app.**

```
historias.json ──► acervo no aparelho (junta com as da pessoa)
                         │ a pessoa abre uma história que tem "pasta das faixas"
                         ▼
        faixas/<id>/partitura.json ──► tocador de faixas ──► tela da história
        vozes.mp3 · efeitos.mp3 · música ──┘      ▲
                                                  └── ajustes da pessoa (efeitos, música, volumes)
```

**O que cada tela busca.**

| Tela | O que busca | Filtro | Máximo de cada vez |
|---|---|---|---|
| Acervo e Início | `historias.json` inteiro, uma vez por abertura (como hoje) | nenhum | 1 arquivo (220 KB hoje) |
| História em faixas | `partitura.json` da pasta daquela história | a pasta da história aberta | 1 arquivo (~15 KB) |
| História em faixas, ao tocar | `vozes.mp3`, `efeitos.mp3` e a música | só os da história aberta | 3 arquivos, cerca de 5 MB (até 8 MB com música própria), baixados inteiros no primeiro play, também no 4G; da segunda vez em diante vêm do aparelho |
| História em faixas | `capa.jpg` | só a da história aberta | 1 imagem (~170 KB) |
| Acervo, na fatia 2 (capa nos cartões) | miniatura da capa | só os cartões visíveis | a definir na fatia 2: miniatura de ~15 KB, nunca a capa cheia |

Nenhuma tela baixa as faixas de outra história. Nada é baixado antes de a pessoa abrir a história.

**Onde fica guardado no aparelho.** A história (texto e campos) fica onde já fica hoje. O ponto em que a pessoa parou
fica nos campos de sempre (`posFrase` e `frasesTotal`, aqui em segundos; página B). Os arquivos de som, a partitura e a
capa ficam na gaveta de músicas do `sw.js` depois de abertos (para ouvir sem internet). Essa gaveta **não é apagada
quando sai versão nova do app** (a gaveta comum é). A partitura e a capa tentam a rede primeiro, para a correção chegar.
A gaveta entrega o som em pedaços, como um servidor, para dar para pular de fala sem internet.

**Mapa das fatias do código.**

| Fatia | Onde mora | O que usa do compartilhado |
|---|---|---|
| Tocador de faixas | `faixas.js` (novo, sozinho) e `faixas.css` dentro dele | nada: recebe tudo por parâmetro |
| Encaixe no leitor | `app.js`, módulo `Leitor` (abrir, play, passo, fechar) | `Musica` (fica calada), `cfg`, `sw.js` (guardar os MP3 da pasta `faixas/`) |
