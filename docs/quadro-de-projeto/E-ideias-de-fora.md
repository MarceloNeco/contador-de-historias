# E · Ideias de fora

[← Índice](1-indice.md)

Ideia, nunca cópia.

- **Radionovela e audiolivro com elenco:** cada personagem com a sua voz e sons de cena por baixo da fala. É o resultado
  que o Marcelo quer ouvir.
- **Programas de edição de áudio (várias raias no tempo):** a partitura do app é isso, só para tocar: raias de vozes,
  efeitos e música com uma agulha.
- **Karaokê:** o texto acompanha o som e marca o trecho atual.

## Novidades abertas e gratuitas (pesquisa de 24/12/2026)

O Marcelo perguntou se há mais melhorias com boas práticas e novidades gratuitas do GitHub. O que está abaixo foi **lido
na página de cada projeto** (licença e idiomas citados de lá) em 24/12/2026. **Nada foi rodado**, fora o que está
marcado "já usado". Nenhuma página promete sotaque brasileiro bom nem voz de criança boa: isso só um teste diz. Voz é
assunto do SonarONE: a lista foi mandada para lá em recado.

| Para quê | Projeto | Licença lida | Português | Situação |
|---|---|---|---|---|
| Conferir a fala e tirar o tempo das palavras | Whisper, pelo faster-whisper | MIT | sim | **já usado no piloto B** |
| Tempo das palavras, mais preciso (alinha o texto que já se conhece) | Qwen3-ForcedAligner (`QwenLM/Qwen3-ASR`) | Apache 2.0 | "Portuguese" | testar; velocidade sem placa de vídeo não informada |
| Idem, reserva | WhisperX (`m-bain/whisperX`) | BSD; alinhador de português Apache 2.0 | sim | roda sem placa de vídeo |
| Voz inventada por descrição ("menina de 6 anos", "avô"), sem copiar ninguém | Qwen3-TTS VoiceDesign (`QwenLM/Qwen3-TTS`) | Apache 2.0 | "Portuguese" (Brasil não citado) | precisa de teste com placa de vídeo alugada |
| Idem | VoxCPM2 (`OpenBMB/VoxCPM`) | Apache 2.0, código e pesos | "Portuguese" (Brasil não citado) | precisa de teste |
| Voz com jeito (sussurro, medo, ternura), sem placa de vídeo | Libra-TTS (`ekambrar100/Libra-TTS`) | Apache 2.0 | "Portuguese" | 8 vozes fixas, sem criança; projeto pequeno e novo, conferir antes |
| Voz em português do Brasil | Chatterbox Multilingual (`resemble-ai/chatterbox`) | MIT | "as spoken in Brazil" | sem manutenção desde 08/2026; põe marca-d'água inaudível |
| Efeito sonoro por descrição | MOSS-SoundEffect (`OpenMOSS/MOSS-TTS`) | Apache 2.0 | pedido em inglês | precisa de teste com placa de vídeo |
| Efeitos prontos | Freesound com filtro CC0 | CC0, lido som a som | — | **já usado no piloto B** |
| Roteiro com marcações virando áudio com várias vozes | TTS-Story (`Xerophayze/TTS-Story`) | Apache 2.0 | usa Kokoro, VoxCPM2, Qwen3 | olhar como ideia para a fatia 4 |
| Volume igual em todas as histórias (norma EBU R128) | `loudnorm` do ffmpeg, ou ffmpeg-normalize | livre | — | adotar na fatia 4 |

**Barrados pela licença (não servem):** Higgs Audio v3 e VibeVoice (só pesquisa), Sony Woosh, torchaudio MMS_FA e o modelo
padrão do ctc-forced-aligner (os três CC BY-NC, proibido uso comercial). Orpheus não lista português.

**Boas práticas do navegador, para o app (cada uma vira fatia, com a regra zero):**

- **Capa e botões na tela de bloqueio do celular** (Media Session): a capa da história, o título e tocar/pausar aparecem
  com a tela bloqueada. Existe no Safari 15+, Chrome 73+ e Firefox 82+.
- **Pedir ao aparelho para não apagar as histórias baixadas** (`StorageManager.persist()`): no iPhone o Safari decide
  sozinho e pode apagar dados após sete dias sem uso do site; pedir a persistência reduz esse risco.
- **Formato do áudio:** continuar com MP3 ou AAC. Opus só toca bem no iPhone a partir do iOS 18.4.
- **Padrão para texto sincronizado:** o W3C tem um rascunho (SyncMediaLite) que usa legendas WebVTT com o tempo de cada
  palavra. Não é oficial ainda; a nossa partitura já cobre isso, e dá para exportar nesse formato se um dia interessar.
