#!/bin/bash
# Receita do piloto B ("O barulho no quintal", vozes abertas), do roteiro às três faixas.
# É a receita de um piloto, não a ferramenta de produção (essa é a fatia 4 da ficha docs/specs/historia-em-faixas.md).
# Precisa de: python3, ffmpeg com rubberband, e a pasta K com o Kokoro (ver LEIA-ME.md).
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"; K="$1"; T="$2"; EFEITOS="$3"; MUSICA="$4"   # pasta do Kokoro, pasta de trabalho, pasta dos efeitos baixados, música
PY="$K/venv/bin/python"
mkdir -p "$T/bruto" "$T/falas" "$T/junta" "$T/pagina"; cd "$T"; cp "$AQUI/falas.json" .

# 1. as falas, uma por arquivo, com as três vozes abertas
"$PY" "$AQUI/falar.py" "$K" bruto falas.json

# 2. o tom de cada personagem. P muda a altura da voz; F muda o "tamanho" de quem fala (criança = menor)
tom(){ local f=$1 P=$2 F=$3; local R=$(python3 -c "print(round($P/$F,4))") I=$(python3 -c "print(round(1/$F,4))")
  ffmpeg -v error -y -i bruto/$f.wav -af "asetrate=24000*$F,aresample=24000,atempo=$I,rubberband=pitch=$R:formant=preserved,highpass=f=70" falas/$f.wav; }
for f in f01_narr f04_narr f05_narr f08_narr f11_narr; do tom $f 0.90 0.96; done     # narrador: mais grave
for f in f03_menina f07_menina; do tom $f 1.42 1.18; done                              # Lia: Dora mais aguda
for f in f06_menino f10_menino; do tom $f 1.50 1.20; done                              # Tito: Alex bem mais agudo
for f in f02_mae f09_pai; do ffmpeg -v error -y -i bruto/$f.wav -af "highpass=f=70" falas/$f.wav; done

# 3. conferência: o reconhecedor ouve cada fala (sem ver o roteiro) e devolve o tempo de cada palavra
"$PY" "$AQUI/ouvir.py" falas falas.json ouvido.json small

# 4. efeitos (CC0, ver CREDITOS.md), cortados, e a música
for f in falas/*.wav; do ffmpeg -v error -y -i $f -ar 44100 -b:a 160k junta/$(basename ${f%.wav}).mp3; done
ffmpeg -v error -y -i "$EFEITOS/1-grilos.mp3" -t 55 -ar 44100 -b:a 160k junta/e_grilos.mp3
ffmpeg -v error -y -i "$EFEITOS/2-porta.mp3" -ar 44100 -b:a 160k junta/e_porta.mp3
ffmpeg -v error -y -ss 4.2 -i "$EFEITOS/3-caminhonete.mp3" -af "afade=t=in:st=0:d=1.5" -ar 44100 -b:a 160k junta/e_caminhonete.mp3
ffmpeg -v error -y -i "$EFEITOS/4-passos.mp3" -t 3.4 -af "afade=t=out:st=2.9:d=0.5" -ar 44100 -b:a 160k junta/e_passos.mp3
"$PY" -I "$AQUI/tem_fala.py" junta/e_*.mp3                # nenhum efeito pode ter voz escondida
cp "$MUSICA" junta/musica.mp3

# 5. a partitura (tempos tirados da duração medida), as três faixas e o tempo das palavras
python3 "$AQUI/partitura-b.py" junta pagina
python3 "$AQUI/montar.py" junta pagina && rm -f pagina/tmp_*
python3 "$AQUI/palavras.py" pagina/partitura.json ouvido.json
