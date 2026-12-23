# A · Mapa das chaves

[← Índice](1-indice.md)

**Como ler.** Cada cartão é um arquivo. A seta sai do campo que aponta e chega no id do arquivo apontado. Os mesmos
nomes valem nas outras páginas.

```
História do acervo (historias.json)          Partitura (faixas/<id da história>/partitura.json)
  id da história  ◄──────────────────────────  id da história
  pasta das faixas ──► (a pasta onde mora a partitura)
  capa ──────────────► arquivo de capa
                                               vozes: papel (ex.: narrador, mae) ◄── fala: papel (quem fala) →
                                               faixa de vozes   ──► arquivo de som
                                               faixa de efeitos ──► arquivo de som
                                               faixa de música  ──► arquivo de som (da pasta ou da pasta musicas/)
```

- A história aponta para a pasta; a partitura repete o id da história, para o app conferir que abriu a pasta certa.
- Cada fala aponta para um papel da lista de vozes da própria partitura. Papel que não está na lista é erro de produção.
