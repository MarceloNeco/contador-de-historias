# G · Consulta: como o app é hoje (versão 1.29.1, 11/12/2026)

[← Índice](1-indice.md)

Fatos, conferidos no código em 23/12/2026.

- **Histórias:** o acervo vem do `historias.json` (36 histórias) e junta com as da pessoa, guardadas no aparelho
  (IndexedDB `ch_dados`). `mesclar()` só acrescenta história nova; na que já existe só mexe em `leituras`. Só baixa o acervo com o ajuste
  "carregar do GitHub" ligado.
- **Ouvir:** módulo `Leitor`. Uma voz só por história. O texto é cortado em trechos; cada trecho é falado na hora (voz
  do aparelho) ou gerado e guardado (ElevenLabs, Gemini, OpenAI com a chave da pessoa; "SolverONE" pela central `linkone`,
  com login e plano).
- **Efeitos:** marcas `[som:nome]` no texto; o módulo `Som` faz o som no código. O som entra entre duas falas; os de
  ambiente (chuva, vento, mar) seguem de 9 a 13 segundos por baixo da voz.
- **Música:** módulo `Musica` (1.28.0), 12 músicas de domínio público; dentro da história toca uma calma, baixinha.
- **Capa:** uma imagem só para o app (`capa.jpg`); cada história tem um emoji do tema.
- **Sem internet:** o `sw.js` guarda o app, o acervo e as músicas que já tocaram.
- **Ajustes que valem aqui:** "Efeitos durante a leitura" (`cfg.efeitos`, `cfg.volEfeitos`), "Música de fundo"
  (`cfg.musica`, `cfg.volMusica`), "Manter a tela acesa".
