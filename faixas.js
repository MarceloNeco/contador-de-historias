/* Contador de Histórias — história em faixas (v1.30.0; ficha docs/specs/historia-em-faixas.md)
 * Toca uma história como uma produção: vozes, efeitos sonoros e música AO MESMO TEMPO, comandados por uma partitura no
 * tempo (faixas/<id da história>/partitura.json, formato "partitura/1"), com o texto acompanhando.
 * Peça sozinha: não conhece o app. Recebe tudo por parâmetro e avisa o que acontece por `aoMudar`.
 *   ContadorFaixas.carregar(pasta, idDaHistoria) → Promise(partitura)   (recusa formato, id ou falas que não batem)
 *   ContadorFaixas.montar({ partitura, pasta, onde, volumes(), destacar(), rolar(el), aoMudar(ev), textos })
 *     → { tocar(), pausar(), ir(seg), passo(±1), tocando(), tempo(), duracao, fechar() }
 *   ev.tipo: 'tocando' (ev.abrindo = ainda sem som) | 'pausado' | 'tempo' | 'fim' | 'erro' (a faixa de vozes não tocou);
 *   ev.t e ev.duracao em segundos.
 * A faixa de vozes manda no tempo; a de efeitos se acerta por ela; a música abaixa enquanto alguém fala.
 * A música nunca entra nem para de uma vez (v1.32.1): entra do zero e sobe, desce antes de parar.
 * Volume da música (v1.32.2), por `volumes().musicaAuto`: Automático (o padrão) abaixa na fala e nivela a música pelo que
 * mede dela (cada trilha vem num volume: todas vão para o mesmo); Manual fica no volume pedido, sem abaixar nem nivelar.
 * O volume dos efeitos e da música passa pelo WebAudio (no iPhone o volume do <audio> não muda). As vozes tocam direto,
 * sem WebAudio: com a tela apagada o iPhone pode calar o WebAudio, e a história não pode parar por isso.
 * Nada sai do aparelho. */
(function (raiz) {
  'use strict';
  var FORMATO = 'partitura/1';
  var NIVEL_MUSICA = 0.55;   // quanto da música entra com o volume de fábrica: a narração fica na frente
  var ABAIXA = 0.35;   // quanto fica a música enquanto alguém fala
  var RESPIRA = 0.35;  // constante de tempo, em segundos, do abaixar e do subir da música em volta das falas
  var ENTRADA = 2;     // segundos para a música entrar, do zero, no primeiro play
  var SAIDA = 0.8;     // segundos para a música descer antes de parar (pausar, sair, fim)
  // nivelamento do Automático (v1.32.2): a música é medida antes do ganho e levada ao mesmo nível, seja qual for a trilha
  var ALVO = 0.0126;   // RMS da música na saída quando ninguém fala (-38 dBFS); na fala vale o ABAIXA em cima disso
  var FATOR_MIN = 0.5, FATOR_MAX = 2;   // o nivelamento multiplica o ganho por um fator entre estes dois
  var PULA = 1, ESPERA = 0.5;   // segundos: o começo da trilha (ainda subindo) não entra na conta; depois, o mínimo medido para o fator agir
  var ACOMODA = 1;     // constante de tempo, em segundos, com que o fator muda (devagar, sem degrau)
  var SILENCIO = 0.001;   // abaixo disto a própria música está em silêncio: não conta, o fator fica como estava
  var PASSO = 0.15;    // quanto os efeitos podem sair do passo das vozes, em segundos
  var CORES = 6;

  function falha(m) { var e = new Error(m); e.faixas = true; return e; }
  function validar(p, idDaHistoria) {
    if (!p || p.formato !== FORMATO) throw falha('formato');
    if (idDaHistoria && p.id !== idDaHistoria) throw falha('id');
    if (!(Number(p.duracao) > 0)) throw falha('duracao');
    var v = p.faixas && p.faixas.vozes;
    if (!v || !v.arquivo || !Array.isArray(v.falas) || !v.falas.length) throw falha('vozes');
    v.falas.forEach(function (f) {
      if (!(f.fim > f.t) || f.t < 0 || !f.texto || !p.vozes || !p.vozes[f.quem]) throw falha('fala');
    });
    return p;
  }
  function carregar(pasta, idDaHistoria) {
    return fetch(pasta + 'partitura.json').then(function (r) {
      if (!r.ok) throw falha('http ' + r.status);
      return r.json();
    }).then(function (p) { return validar(p, idDaHistoria); });
  }

  function css() {
    var d = raiz.document;
    if (d.getElementById('fx-css')) return;
    var s = d.createElement('style'); s.id = 'fx-css';
    s.textContent =
      '.fx-capa{margin:0 0 18px}.fx-capa img{display:block;width:100%;max-width:340px;aspect-ratio:1;object-fit:cover;border-radius:18px;margin:0 auto}' +
      '.fx-fala{margin:0 0 14px}.fx-quem{display:block;font-size:.72em;font-weight:800;letter-spacing:.02em}' +
      '.fx-fala .fr{cursor:pointer}.fx-som{margin:0 0 14px;font-size:.78em;font-style:italic;opacity:.6}.fx-som.fx-agora{opacity:1}' +
      '.fx-q0{color:#f6d98b}.fx-q1{color:#f49ac1}.fx-q2{color:#7fb7ff}.fx-q3{color:#7fe0b5}.fx-q4{color:#c8a2ff}.fx-q5{color:#ffb36b}' +
      'body.tema-claro .fx-q0{color:#7a5b00}body.tema-claro .fx-q1{color:#a3285f}body.tema-claro .fx-q2{color:#1d5fb8}' +
      'body.tema-claro .fx-q3{color:#17704c}body.tema-claro .fx-q4{color:#6b3fc0}body.tema-claro .fx-q5{color:#a85a00}' +
      'body.com-faixas #btn-baixar-voz,body.com-faixas #btn-apagar-voz-hist{display:none}';
    d.head.appendChild(s);
  }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // arquivo com barra é do site (ex.: musicas/x.mp3); sem barra é da pasta da história
  function endereco(pasta, arquivo) { return arquivo.indexOf('/') >= 0 ? arquivo : pasta + arquivo; }

  function montar(o) {
    var d = raiz.document, p = o.partitura, DUR = Number(p.duracao);
    var falas = p.faixas.vozes.falas, sons = (p.faixas.efeitos && p.faixas.efeitos.sons) || [], mus = p.faixas.musica || null;
    var papeis = Object.keys(p.vozes);
    var avisar = o.aoMudar || function () {};
    var volumes = o.volumes || function () { return { efeitos: 1, musica: 1, musicaAuto: true }; };
    css();

    // ---- texto: capa, falas com o nome de quem fala e os efeitos no ponto em que entram ----
    var linhas = falas.map(function (f, i) { return { t: f.t, fala: i }; })
      .concat(sons.map(function (s, i) { return { t: s.t, som: i }; }))
      .sort(function (a, b) { return a.t - b.t; });
    o.onde.innerHTML =
      (p.capa !== false ? '<div class="fx-capa"><img alt="" src="' + esc(o.url ? o.url(p.capa) : o.pasta + (p.capa || 'capa.jpg')) + '"></div>' : '') +
      linhas.map(function (l) {
        if (l.som !== undefined) return '<p class="fx-som" data-som="' + l.som + '">♪ ' + esc(sons[l.som].nome) + '</p>';
        var f = falas[l.fala];
        return '<p class="fx-fala" data-fala="' + l.fala + '"><b class="fx-quem fx-q' + (papeis.indexOf(f.quem) % CORES) + '">' + esc(p.vozes[f.quem].nome) +
          (f.jeito ? ' · ' + esc(f.jeito) : '') + '</b><span class="fr">' + esc(f.texto) + '</span></p>';
      }).join('');
    var capa = o.onde.querySelector('.fx-capa img');
    if (capa) capa.addEventListener('error', function () { capa.parentNode.remove(); });   // sem capa, o texto sobe
    Array.prototype.forEach.call(o.onde.querySelectorAll('.fx-fala .fr'), function (el) {
      el.addEventListener('click', function () { ir(falas[Number(el.parentNode.getAttribute('data-fala'))].t); });
    });

    // ---- som: um <audio> por faixa ----
    // o.url(arquivo): quem monta pode dar o endereço de cada arquivo (história particular: endereço assinado do depósito)
    function novo(arquivo) { var a = new Audio(); a.preload = 'auto'; if (o.url) a.crossOrigin = 'anonymous';   // de outro endereço: sem isto o WebAudio entrega silêncio
      a.src = o.url ? o.url(arquivo) : endereco(o.pasta, arquivo); return a; }
    var aVozes = novo(p.faixas.vozes.arquivo);
    var aEfeitos = p.faixas.efeitos && p.faixas.efeitos.arquivo ? novo(p.faixas.efeitos.arquivo) : null;
    var aMusica = mus && mus.arquivo ? novo(mus.arquivo) : null;
    if (aMusica) aMusica.loop = !!mus.repete;
    var ctx = null, gEfeitos = null, gMusica = null, ativo = false, fechado = false, relogio = 0, ultimaFala = -2, acertouEm = 0;
    var anMusica = null, gNivel = null, amostras = null, soma = 0, medido = -PULA, fator = 1, mediuEm = 0;   // nivelamento da música
    var entraAte = 0, tSai = 0;   // até quando vale a entrada do primeiro play; relógio da descida da música
    if (aEfeitos) aEfeitos.addEventListener('error', function () { aEfeitos = null; });   // sem efeitos, a história toca assim mesmo
    if (aMusica) aMusica.addEventListener('error', function () { aMusica = null; });
    aVozes.addEventListener('error', function () { if (fechado) return; parar(); avisar({ tipo: 'erro' }); });
    aVozes.addEventListener('ended', fim);
    aVozes.addEventListener('playing', function () { if (ativo && !fechado) avisar({ tipo: 'tocando', t: t(), duracao: DUR }); });

    function ligar() {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
      var AC = raiz.AudioContext || raiz.webkitAudioContext; if (!AC) return;
      try {
        ctx = new AC();
        if (aEfeitos) { gEfeitos = ctx.createGain(); ctx.createMediaElementSource(aEfeitos).connect(gEfeitos); gEfeitos.connect(ctx.destination); }
        // música → analisador (mede antes de qualquer ganho) → fator do nivelamento → ganho da mistura → saída
        if (aMusica) { gMusica = ctx.createGain(); var fonte = ctx.createMediaElementSource(aMusica);
          anMusica = ctx.createAnalyser(); anMusica.fftSize = 4096; amostras = new Float32Array(anMusica.fftSize); gNivel = ctx.createGain();
          fonte.connect(anMusica); anMusica.connect(gNivel); gNivel.connect(gMusica); gMusica.connect(ctx.destination); }
      } catch (e) { ctx = null; gEfeitos = gMusica = gNivel = anMusica = null; }
    }
    // RMS do que a música tocou na última janela do analisador (0 = parada, sem medida ou só zeros)
    function medirMusica() {
      if (!anMusica || !anMusica.getFloatTimeDomainData || !aMusica || aMusica.paused) return 0;
      anMusica.getFloatTimeDomainData(amostras);
      for (var q = 0, i = 0; i < amostras.length; i++) q += amostras[i] * amostras[i];
      return Math.sqrt(q / amostras.length);
    }
    // Automático: mede a trilha (média de tudo o que já tocou) e leva a música ao ALVO, devagar. Sem medida (sem WebAudio, áudio de outro
    // endereço sem permissão: só zeros) o fator fica 1. Manual: sem nivelamento.
    function nivelar(auto) {
      if (!gNivel) return;
      var agora = ctx.currentTime, dt = Math.min(0.5, agora - mediuEm), rms = auto ? medirMusica() : 0;
      mediuEm = agora;
      if (rms >= SILENCIO) {
        // média de TUDO o que a trilha já tocou, e não dos últimos segundos: o fator acerta o volume da trilha inteira
        // e não desfaz o sobe e desce que a produção gravou nela (mais baixa na fala, mais alta nas pausas)
        medido += dt;
        if (medido > 0) soma += (rms * rms - soma) * Math.min(1, dt / medido);
        if (medido >= ESPERA) fator = Math.max(FATOR_MIN, Math.min(FATOR_MAX, ALVO / (Math.sqrt(soma) * NIVEL_MUSICA)));
      }
      gNivel.gain.setTargetAtTime(auto ? fator : 1, agora, ACOMODA);
    }
    // tc: constante de tempo da mudança, em segundos (0 = na hora)
    function ganho(g, a, v, tc) {
      v = Math.max(0, Math.min(1.5, v));
      if (g) { if (tc) g.gain.setTargetAtTime(v, ctx.currentTime, tc); else g.gain.value = v; }
      else if (a) a.volume = Math.min(1, v);
    }
    var t = function () { return aVozes.currentTime || 0; };
    function falaEm(seg) { for (var i = 0; i < falas.length; i++) if (seg >= falas[i].t && seg < falas[i].fim) return i; return -1; }
    // onde a música deve estar no segundo `seg` da história (null = fora do trecho dela)
    function pontoDaMusica(seg) {
      var ini = Number(mus.t) || 0, ate = mus.fim == null ? DUR : Number(mus.fim);
      if (seg < ini || seg >= ate) return null;
      var x = seg - ini, dm = aMusica.duration;
      return (mus.repete && dm > 0 && isFinite(dm)) ? x % dm : x;
    }
    // a música não para de uma vez: desce e só então para (sem WebAudio não há como descer: para na hora)
    function sumirMusica() {
      if (!aMusica || aMusica.paused || tSai) return;
      if (!gMusica) { aMusica.pause(); return; }
      gMusica.gain.cancelScheduledValues(ctx.currentTime); gMusica.gain.setTargetAtTime(0, ctx.currentTime, SAIDA / 3);
      tSai = setTimeout(function () { tSai = 0; if (aMusica) aMusica.pause(); }, SAIDA * 1000);
    }
    function acertarMusica(tocar) {
      if (!aMusica) return;
      var pm = pontoDaMusica(t());
      if (pm === null || !tocar) { sumirMusica(); return; }
      if (tSai) { clearTimeout(tSai); tSai = 0; }   // voltou a tocar no meio da descida: a música segue e sobe de novo
      if (aMusica.paused) {
        if (gMusica) { gMusica.gain.cancelScheduledValues(ctx.currentTime); gMusica.gain.setValueAtTime(0, ctx.currentTime); }   // entra do zero; o pulso sobe
        try { aMusica.currentTime = pm; } catch (e) {} aMusica.play().catch(function () {});
      }
    }
    // a cada instante: volumes, música abaixando na fala, efeitos no passo, texto marcado
    function pulso() {
      var seg = t(), i = falaEm(seg), vol = volumes() || {}, auto = vol.musicaAuto !== false;
      if (aEfeitos && ativo && Math.abs(aEfeitos.currentTime - seg) > PASSO && Date.now() - acertouEm > 1000) { acertouEm = Date.now(); try { aEfeitos.currentTime = seg; } catch (e) {} }
      ganho(gEfeitos, aEfeitos, Number(vol.efeitos) || 0, 0);
      var perto = falas.some(function (f) { return seg >= f.t - 0.1 && seg < f.fim + 0.1; });
      acertarMusica(ativo);
      // na entrada do primeiro play sobe mais devagar; para abaixar na fala, sempre no passo de sempre (no Manual não abaixa)
      if (!tSai) ganho(gMusica, aMusica, (Number(vol.musica) || 0) * NIVEL_MUSICA * (auto && perto ? ABAIXA : 1), (!perto && Date.now() < entraAte) ? ENTRADA / 3 : RESPIRA);
      nivelar(auto);
      marcar(seg, i);
      avisar({ tipo: 'tempo', t: seg, duracao: DUR });
    }
    function marcar(seg, i) {
      var liga = !o.destacar || o.destacar();
      Array.prototype.forEach.call(o.onde.querySelectorAll('.fx-som'), function (el) {
        var s = sons[Number(el.getAttribute('data-som'))];
        el.classList.toggle('fx-agora', liga && seg >= s.t && seg < s.fim && seg > 0);
      });
      if (i === ultimaFala) return;
      ultimaFala = i;
      Array.prototype.forEach.call(o.onde.querySelectorAll('.fr.now'), function (el) { el.classList.remove('now'); });
      if (!liga || i < 0) return;
      var el = o.onde.querySelector('.fx-fala[data-fala="' + i + '"] .fr');
      if (el) { el.classList.add('now'); if (o.rolar) o.rolar(el); }
    }

    function tocar() {
      if (fechado || ativo) return;
      ligar();
      if (t() >= DUR - 0.25) ir(0);
      var seg = t();
      if (aEfeitos) { try { aEfeitos.currentTime = seg; } catch (e) {} }
      // os três play() saem aqui, dentro do toque da pessoa: o iPhone só deixa tocar o que começa no toque
      ativo = true;
      if (!entraAte) entraAte = Date.now() + ENTRADA * 1000;
      var pv = aVozes.play();
      if (aEfeitos) aEfeitos.play().catch(function () {});
      pulso();
      clearInterval(relogio); relogio = setInterval(function () { if (ativo) pulso(); }, 100);
      avisar({ tipo: 'tocando', abrindo: true, t: seg, duracao: DUR });
      if (pv && pv.catch) pv.catch(function () { if (fechado || !ativo) return; parar(); avisar({ tipo: 'erro' }); });
    }
    function parar() {
      ativo = false; clearInterval(relogio);
      aVozes.pause(); if (aEfeitos) aEfeitos.pause(); sumirMusica();
    }
    function pausar() { if (!ativo) return; parar(); avisar({ tipo: 'pausado', t: t(), duracao: DUR }); }
    function fim() {
      if (fechado) return;
      parar(); ultimaFala = -2; marcar(0, -1);
      // volta ao começo: o próximo play recomeça, e quem perguntar o tempo depois do fim não acha "parou no meio"
      try { aVozes.currentTime = 0; } catch (e) {}
      if (aEfeitos) { try { aEfeitos.currentTime = 0; } catch (e) {} }
      avisar({ tipo: 'fim', t: DUR, duracao: DUR });
    }
    function ir(seg) {
      seg = Math.max(0, Math.min(DUR - 0.05, Number(seg) || 0));
      try { aVozes.currentTime = seg; } catch (e) {}
      if (aEfeitos) { try { aEfeitos.currentTime = seg; } catch (e) {} }
      if (aMusica && !aMusica.paused) aMusica.pause();   // recomeça no ponto certo no próximo pulso
      ultimaFala = -2;
      if (ativo) pulso(); else { marcar(seg, falaEm(seg)); avisar({ tipo: 'tempo', t: seg, duracao: DUR }); }
    }
    // fala anterior (dir -1) ou próxima (dir +1), a partir de onde está
    function passo(dir) {
      var seg = t(), alvo = null, i;
      if (dir > 0) { for (i = 0; i < falas.length; i++) if (falas[i].t > seg + 0.05) { alvo = falas[i].t; break; } }
      else { for (i = falas.length - 1; i >= 0; i--) if (falas[i].t < seg - 1) { alvo = falas[i].t; break; } if (alvo === null) alvo = 0; }
      if (alvo !== null) ir(alvo);
    }
    function fechar() {
      if (fechado) return;
      parar(); fechado = true;
      var soltar = function (a) { if (a) { a.removeAttribute('src'); try { a.load(); } catch (e) {} } };
      soltar(aVozes); soltar(aEfeitos);
      var resto = function () { soltar(aMusica); if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; } };
      if (tSai) setTimeout(resto, SAIDA * 1000); else resto();   // a música ainda está descendo: some de vez só depois
    }
    return { tocar: tocar, pausar: pausar, ir: ir, passo: passo, fechar: fechar, tocando: function () { return ativo; }, tempo: t, duracao: DUR };
  }

  raiz.ContadorFaixas = { FORMATO: FORMATO, validar: validar, carregar: carregar, montar: montar };
})(window);
