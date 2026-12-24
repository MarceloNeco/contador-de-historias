História de mentira para os testes da história em faixas (`teste/faixas.js`). Os sons são tons gerados por ferramenta
(ffmpeg), sem voz e sem direito de ninguém. Não aparece no app: nenhuma história do acervo aponta para esta pasta.

Trilhas de teste do nivelamento automático da música (1.32.2, bloco 16 do `teste/faixas.js`): o mesmo tom (220 Hz + 330 Hz),
13 s, mono. `tom-forte.mp3` a -27 dB (RMS), `tom-fraco.mp3` 12 dB abaixo (-39 dB) e `tom-com-silencio.mp3`, a forte com
silêncio do segundo 4 ao 9. Feitas assim:

```
T='(sin(2*PI*220*t)+sin(2*PI*330*t))'
ffmpeg -f lavfi -i "aevalsrc=0.04467*$T:s=44100:d=13" -ac 1 -c:a libmp3lame -b:a 32k tom-forte.mp3
ffmpeg -f lavfi -i "aevalsrc=0.01122*$T:s=44100:d=13" -ac 1 -c:a libmp3lame -b:a 32k tom-fraco.mp3
ffmpeg -f lavfi -i "aevalsrc=0.04467*$T*(lt(t\,4)+gte(t\,9)):s=44100:d=13" -ac 1 -c:a libmp3lame -b:a 32k tom-com-silencio.mp3
```

`tom-que-abaixa.mp3` (CA47): a forte, 9 dB mais baixa do segundo 5 em diante, como a trilha que a produção abaixa na fala:

```
ffmpeg -f lavfi -i "aevalsrc=0.04467*$T*(lt(t\,5)+0.355*gte(t\,5)):s=44100:d=13" -ac 1 -c:a libmp3lame -b:a 32k tom-que-abaixa.mp3
```
