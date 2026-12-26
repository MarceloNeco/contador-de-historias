/* Teste da história em faixas (v1.30.0, ficha docs/specs/historia-em-faixas.md): vozes, efeitos e música tocando juntos
   pela partitura, texto acompanhando, capa, ajustes do app, fim, retomar, volta ao leitor comum e uso sem internet.
   Tudo local: história de mentira em teste/faixas-exemplo/ (tons gerados, sem voz). Uso: node teste/faixas.js
   Desde a 1.32.2 (blocos 15 e 16): Automático, Manual e Desligada, e o nivelamento medido da música (o som é medido de
   verdade, antes dos ganhos e na saída). */
const fs = require('fs'), path = require('path');
const { contexto, semear, vozDeMentira, vigiar, iniciar } = require('./comum');

const PASTA = 'teste/faixas-exemplo/';
const TEXTO = 'Era uma vez um sino que só tocava de noite. Quem tocou o sino? E, bem devagar, todos dormiram.';
const historia = (extra) => Object.assign({ id: 'teste_faixas', titulo: 'O sino da noite', idade: '6-9', tema: 'noite', personagens: '', serie: '', ordem: 0,
  criadaEm: '2026-12-01T10:00:00.000Z', texto: TEXTO, faixas: PASTA }, extra || {});
let falhas = 0;
const conf = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) falhas++; };

// espia cada <audio> ligado ao WebAudio e o volume dele (o ganho criado logo antes de ligar o <audio>)
function espiar() {
  const AC = window.AudioContext || window.webkitAudioContext;
  const cg = AC.prototype.createGain;
  AC.prototype.createGain = function () { const g = cg.call(this); this.__ultimo = g; return g; };
  const cm = AC.prototype.createMediaElementSource;
  const nomeDe = (el) => (el.getAttribute('src') || '').replace(/^.*\//, '');
  window.__el = {}; window.__g = {}; window.__webaudio = [];
  // (1.32.2) o som de cada <audio> ligado ao WebAudio, medido de verdade: antes de qualquer ganho (__antes) e na saída,
  // depois de todos (__depois). A conta é pelo sinal, não pelo número guardado no ganho.
  const con = AudioNode.prototype.connect;
  const sonda = (c) => { const a = c.createAnalyser(); a.fftSize = 2048; return a; };
  const origem = (no) => no.__el || (no.__de || []).map(origem).find(Boolean) || null;
  AC.prototype.createMediaElementSource = function (el) { el.__ganho = this.__ultimo; window.__webaudio.push(el);
    const no = cm.call(this, el); no.__el = el; el.__antes = sonda(this); con.call(no, el.__antes); return no; };
  AudioNode.prototype.connect = function (para) {
    if (para instanceof AudioNode) { (para.__de = para.__de || []).push(this);
      if (para === this.context.destination) { const el = origem(this); if (el && !el.__depois) { el.__depois = sonda(this.context); con.call(this, el.__depois); } } }
    return con.apply(this, arguments);
  };
  window.__rms = (an) => { if (!an) return null; const b = new Float32Array(an.fftSize); an.getFloatTimeDomainData(b); let q = 0; for (let i = 0; i < b.length; i++) q += b[i] * b[i]; return Math.sqrt(q / b.length); };
  const pl = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { const n = nomeDe(this); window.__el[n] = this; if (this.__ganho) window.__g[n] = this.__ganho; return pl.call(this); };
  // tela bloqueada do celular: o que o app entrega ao aparelho (capa, posição e botões)
  window.__acoes = {}; window.__pos = undefined;
  if (navigator.mediaSession) {
    const sa = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession);
    navigator.mediaSession.setActionHandler = (nome, fn) => { window.__acoes[nome] = fn; return sa(nome, fn); };
    const sp = navigator.mediaSession.setPositionState.bind(navigator.mediaSession);
    navigator.mediaSession.setPositionState = (e) => { window.__pos = e || null; return sp(e); };
  }
}
async function abrir(browser, base, opc) {
  opc = opc || {};
  const { ctx } = await contexto(browser, base, opc);   // opc.largura e opc.altura: o tamanho da tela
  await vozDeMentira(ctx);
  await ctx.addInitScript(espiar);
  // celular mais antigo: tem a tela bloqueada, mas não tem "pular para um ponto" nem posição
  if (opc.celularAntigo) await ctx.addInitScript(() => { const m = navigator.mediaSession, w = m.setActionHandler;
    m.setActionHandler = (n, fn) => { if (n === 'seekto') throw new TypeError('seekto não existe'); return w(n, fn); }; m.setPositionState = undefined; });
  if (opc.capaLenta) await ctx.route('**/faixas-exemplo/capa.jpg', async (r) => { await new Promise((ok) => setTimeout(ok, opc.capaLenta)); r.continue(); });
  for (const f of (opc.falta || [])) await ctx.route('**/faixas-exemplo/' + f, (r) => r.fulfill({ status: 404, body: 'nao' }));
  if (opc.partitura) await ctx.route('**/faixas-exemplo/partitura.json', async (r) => {
    const j = JSON.parse(fs.readFileSync(path.join(__dirname, 'faixas-exemplo', 'partitura.json'), 'utf8')); opc.partitura(j);
    if (opc.atraso) await new Promise((ok) => setTimeout(ok, opc.atraso));
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(j) });
  });
  if (opc.acervo) await ctx.route('**/historias.json*', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(opc.acervo) }));
  await semear(ctx, { ch_config: Object.assign({ motorVoz: 'nativo', carregarGithub: !!opc.acervo, saudarAntes: false }, opc.cfg || {}), ch_historias: opc.historias || [historia()] });
  const page = await ctx.newPage();
  const erros = []; vigiar(page, erros);
  await page.goto(base + '/index.html');
  await page.waitForSelector('#tela-inicio', { state: 'attached' });
  await page.waitForTimeout(700);
  return { ctx, page, erros };
}
async function abrirHistoria(page) {
  await page.click('nav.tabs button[data-tela=acervo]');
  await page.click('#lista-acervo .hist[data-id=teste_faixas]');
  await page.waitForTimeout(900);
}
const estado = (page) => page.evaluate(() => {
  const t = (n) => window.__el[n] ? Math.round(window.__el[n].currentTime * 100) / 100 : null;
  const g = (n) => window.__g[n] ? Math.round(window.__g[n].gain.value * 100) / 100 : null;
  const p = (n) => window.__el[n] ? window.__el[n].paused : null;
  return { tv: t('vozes.mp3'), te: t('efeitos.mp3'), tm: t('infinite-peace.mp3'), pv: p('vozes.mp3'), pe: p('efeitos.mp3'), pm: p('infinite-peace.mp3'),
    ge: g('efeitos.mp3'), gm: g('infinite-peace.mp3'),
    agora: Array.from(document.querySelectorAll('#lt-texto .fr.now')).map((e) => e.textContent), play: document.querySelector('#btn-play').textContent,
    status: document.querySelector('#leitor-status').textContent };
});
const esperar = async (page, fn, ms) => { const t0 = Date.now(); let e; while (Date.now() - t0 < (ms || 8000)) { e = await estado(page); if (fn(e)) return e; await page.waitForTimeout(120); } return e; };
const perto = (v, alvo) => v !== null && Math.abs(v - alvo) <= 0.03;
// mexe num controle deslizante como a pessoa (arrasta e solta); false = o controle não existe
const mexer = async (page, sel, valor) => { if (!(await page.$(sel))) return false; await page.fill(sel, String(valor)); await page.dispatchEvent(sel, 'change'); return true; };
// partitura com um trecho comprido sem fala (só a última, de 8 a 11 s): dá para ver a música no nível cheio
const SO_A_ULTIMA_FALA = (j) => { j.faixas.vozes.falas = j.faixas.vozes.falas.slice(2); };
// mede o volume de um som de 50 em 50 ms, por `ms`, a partir de quando ele existe (e de quando a página ganha a `classe`):
// [{ t: milissegundos, g: ganho, p: parado }]
const medir = (page, nome, ms, classe) => page.evaluate(([n, dur, cl]) => new Promise((ok) => {
  const l = []; let t0 = 0;
  const r = setInterval(() => {
    const g = window.__g[n], el = window.__el[n];
    if (!g || (cl && !document.body.classList.contains(cl))) return;
    if (!t0) t0 = performance.now();
    const t = Math.round(performance.now() - t0);
    l.push({ t, g: Math.round(g.gain.value * 1000) / 1000, p: el.paused });
    if (t >= dur) { clearInterval(r); ok(l); }
  }, 50);
  setTimeout(() => { clearInterval(r); ok(l); }, dur + 8000);
}), [nome, ms, classe || '']);
// (1.32.2) ouve a música de 100 em 100 ms, por `ms`, a partir de quando ela existe:
// [{ t: segundo da história, a: RMS antes dos ganhos, d: RMS na saída, g: ganho da mistura (o de sempre), dt: ms desde a leitura anterior }]
const ouvir = (page, nome, ms) => page.evaluate(([n, dur]) => new Promise((ok) => {
  const l = []; let t0 = 0, antes = 0;
  const r = setInterval(() => {
    const el = window.__el[n], g = window.__g[n], agora = performance.now();
    if (!el || !g) return;
    if (!t0) t0 = antes = agora;
    l.push({ t: (window.__el['vozes.mp3'] || {}).currentTime || 0, a: window.__rms(el.__antes), d: window.__rms(el.__depois), g: g.gain.value, dt: Math.round(agora - antes) });
    antes = agora;
    if (agora - t0 >= dur) { clearInterval(r); ok(l); }
  }, 100);
  setTimeout(() => { clearInterval(r); ok(l); }, dur + 8000);
}), [nome, ms]);
const dB = (x) => Math.round(200 * Math.log10(x || 1e-9)) / 10;
// nível médio (RMS, em dB) de um campo das leituras entre dois segundos da história
const nivel = (l, campo, de, ate) => { const v = l.filter((x) => x.t >= de && x.t <= ate).map((x) => x[campo] * x[campo]); return v.length ? dB(Math.sqrt(v.reduce((a, b) => a + b, 0) / v.length)) : null; };
// o fator do nivelamento, pelo sinal: (saída ÷ entrada) ÷ ganho da mistura; só onde há música e a mistura já entrou
const fatores = (l, minimo) => l.filter((x) => x.g >= 0.3 && x.a > (minimo || 0.005)).map((x) => ({ t: x.t, dt: x.dt, f: x.d / x.a / x.g }));
// toca num botão como a pessoa; false = o botão não existe ou não aparece
const tocarEm = async (page, sel) => { const b = await page.$(sel); if (!b || !(await b.isVisible())) return false; await b.click(); return true; };
// quem não existe, não aparece ou passa da borda da tela
const fora = (page, sels) => page.evaluate((ss) => ss.map((s) => { const el = document.querySelector(s); if (!el) return s + ' (não existe)';
  const r = el.getBoundingClientRect(); return (r.width > 0 && r.height > 0 && r.left >= 0 && r.right <= window.innerWidth + 0.5) ? '' : s + ' (' + Math.round(r.left) + ' a ' + Math.round(r.right) + ')'; }).filter(Boolean)
  .concat(document.documentElement.scrollWidth > window.innerWidth + 1 ? ['a página rola para o lado'] : []), sels);
const em = (l, ms) => l.find((x) => x.t >= ms) || l[l.length - 1] || {};
const guardada = (page) => page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('ch_dados', 1); r.onsuccess = () => { const q = r.result.transaction('kv').objectStore('kv').get('historias'); q.onsuccess = () => ok((JSON.parse(q.result || '[]')).find((h) => h.id === 'teste_faixas') || null); }; r.onerror = () => ok(null); }));

(async () => {
  const { base, browser, fechar } = await iniciar();
  try {
    console.log('1. Abrir: texto por falas, quem fala e a capa');
    let { ctx, page, erros } = await abrir(browser, base);
    await abrirHistoria(page);
    conf(await page.evaluate(() => document.body.classList.contains('com-faixas')), 'CA1 a história abre no modo de faixas');
    const falas = await page.$$eval('#lt-texto .fx-fala', (l) => l.map((e) => e.querySelector('.fx-quem').textContent.trim() + ' | ' + e.querySelector('.fr').textContent.trim()));
    conf(falas.length === 3 && /^Narrador \| Era uma vez um sino/.test(falas[0]) && /^Lia · sussurrando \| Quem tocou o sino\?/.test(falas[1]), 'CA1 três falas, cada uma com o nome de quem fala (e o jeito)');
    conf(await page.$eval('#lt-texto .fx-capa img', (i) => /teste\/faixas-exemplo\/capa\.jpg$/.test(i.src) && i.complete && i.naturalWidth > 0), 'CA1 a capa da história aparece no alto do texto');
    conf((await page.$$eval('#lt-texto .fx-som', (l) => l.map((e) => e.textContent.trim()))).join('|') === '♪ sininho', 'CA1 o efeito aparece no texto, no lugar em que entra');
    conf(await page.$eval('#btn-baixar-voz', (e) => getComputedStyle(e).display === 'none'), 'CA1 o botão de baixar a voz não aparece (a voz já vem pronta)');

    console.log('2. Tocar: três faixas juntas, texto acompanhando, música abaixa na fala');
    await page.click('#btn-play');
    let e = await esperar(page, (x) => x.tv > 1.4 && x.tv < 3.6);
    conf(e.pv === false && e.pe === false && e.pm === false, 'CA2 vozes, efeitos e música tocam ao mesmo tempo');
    conf(await page.evaluate(() => window.__webaudio.indexOf(window.__el['vozes.mp3']) < 0), 'CA2 as vozes tocam direto, fora do WebAudio (não param com a tela apagada)');
    conf(Math.abs(e.tv - e.te) < 0.3, 'CA2 efeitos no mesmo ponto das vozes (' + e.tv + ' s e ' + e.te + ' s)');
    conf(e.play === '⏸', 'CA2 o botão vira ⏸');
    conf(e.agora.length === 1 && /Era uma vez um sino/.test(e.agora[0]), 'CA3 a fala do momento fica marcada');
    conf(await page.evaluate(() => { const m = Object.keys(window.__el).filter((k) => !/^(vozes|efeitos|infinite-peace)\.mp3$/.test(k)); return m.every((k) => window.__el[k].paused); }), 'CA6 a música de fundo do app fica calada na história em faixas');
    e = await esperar(page, (x) => x.tv > 3 && x.tv < 3.9);
    conf(e.gm !== null && e.gm > 0.1 && e.gm <= 0.2, 'CA4/CA31 enquanto alguém fala, a música fica bem baixa: no máximo 0,20 (' + e.gm + ')');
    e = await esperar(page, (x) => x.tv > 4.65 && x.tv < 4.88);
    conf(e.agora.length === 0, 'CA3 entre duas falas nada fica marcado');
    conf(e.gm > 0.4 && e.gm <= 0.58, 'CA4/CA31 entre as falas a música sobe de novo, sem passar de 0,55 (' + e.gm + ')');
    conf(await page.$eval('#lt-texto .fx-som', (el) => el.classList.contains('fx-agora')), 'CA3 o efeito do momento fica marcado');
    e = await esperar(page, (x) => x.tv > 5.3 && x.tv < 6.8);
    conf(e.agora.length === 1 && /Quem tocou o sino/.test(e.agora[0]), 'CA3 a marca passa para a fala seguinte');

    console.log('3. Pausar, pular, tocar numa fala');
    await page.click('#btn-play');
    e = await esperar(page, (x) => x.pv === true);
    const parado = e.tv; await page.waitForTimeout(1100); e = await estado(page);   // a música desce (0,8 s) antes de parar
    conf(e.pv && e.pe && e.pm && Math.abs(e.tv - parado) < 0.05 && e.play === '▶', 'CA7 pausar para as três faixas');
    await page.click('#btn-avancar-fr'); await page.waitForTimeout(300); e = await estado(page);
    conf(Math.abs(e.tv - 8) < 0.2, 'CA7 ⏭ vai para o começo da próxima fala (' + e.tv + ' s)');
    await page.click('#btn-voltar-fr'); await page.waitForTimeout(300); e = await estado(page);
    conf(Math.abs(e.tv - 5) < 0.2, 'CA7 ⏮ volta para a fala anterior (' + e.tv + ' s)');
    await page.click('#lt-texto .fx-fala:nth-of-type(1) .fr'); await page.waitForTimeout(300); e = await estado(page);
    conf(Math.abs(e.tv - 1) < 0.2, 'CA7 tocar numa fala leva para ela (' + e.tv + ' s)');

    console.log('4. Fechar no meio e voltar');
    await page.click('#lt-texto .fx-fala:nth-of-type(3) .fr'); await page.waitForTimeout(200);
    await page.click('#btn-play'); await esperar(page, (x) => x.tv > 8.6);
    await page.click('#btn-fechar-leitor'); await page.waitForTimeout(1100);
    e = await estado(page);
    conf(e.pv && e.pe && e.pm, 'CA9 fechar a história para as três faixas');
    conf(await page.evaluate(() => !document.body.classList.contains('com-faixas')), 'CA9 fora da história o modo de faixas sai');
    let g = await guardada(page);
    conf(g && g.posFrase >= 8 && g.posFrase <= 11 && g.frasesTotal === 12, 'CA9 o ponto em que parou fica guardado (' + (g && g.posFrase) + ' s de ' + (g && g.frasesTotal) + ')');
    await page.click('#lista-acervo .hist[data-id=teste_faixas]'); await page.waitForTimeout(900);
    conf(await page.$eval('#barra-retomar', (el) => !el.classList.contains('oculto')) && /você parou em \d+%/.test(await page.textContent('#txt-retomar')), 'CA9 ao abrir de novo, avisa onde parou');
    await page.click('#btn-play'); e = await esperar(page, (x) => x.tv > 8.5 && x.pv === false);
    conf(e.tv > 8 && e.tv < 11.5, 'CA9 o play continua de onde parou (' + e.tv + ' s)');

    console.log('5. Fim da história');
    e = await esperar(page, (x) => /fim da história/.test(x.status), 9000);
    conf(/fim da história/.test(e.status) && e.play === '▶', 'CA8 no fim: "fim da história" e o botão volta a ▶');
    await page.waitForTimeout(1100); e = await estado(page);
    conf(e.pe && e.pm, 'CA8 no fim, efeitos e música param');
    g = await guardada(page);
    conf(g && g.lida === true && g.leituras === 1 && !g.posFrase, 'CA8 a história fica marcada como lida, com uma leitura, e sem ponto de retomada');
    conf(erros.length === 0, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
    await ctx.close();

    console.log('6. Ajustes do app: efeitos e música desligados');
    ({ ctx, page, erros } = await abrir(browser, base, { cfg: { efeitos: false, musica: false } }));
    await abrirHistoria(page);
    await page.click('#btn-play'); e = await esperar(page, (x) => x.tv > 1.3);
    conf(e.ge === 0, 'CA5 "Efeitos durante a leitura" desligado: a faixa de efeitos fica muda');
    conf(e.gm === 0, 'CA5 "Música de fundo" desligada: a música da história fica muda');
    conf(e.pv === false, 'CA5 as vozes tocam mesmo assim');
    await ctx.close();
    ({ ctx, page, erros } = await abrir(browser, base, { cfg: { volEfeitos: 35, volMusica: 60 }, partitura: SO_A_ULTIMA_FALA }));
    await abrirHistoria(page);
    await page.click('#btn-play'); e = await esperar(page, (x) => x.tv > 3 && x.tv < 4);
    conf(e.ge === 1 && perto(e.gm, 0.55), 'CA5/CA31 com os volumes de fábrica, os efeitos tocam como foram produzidos e a música fica em 0,55 (efeitos ' + e.ge + ', música ' + e.gm + ')');
    await ctx.close();

    console.log('7. Quando as faixas não abrem, vale o leitor comum');
    for (const [nome, extra] of [['pasta que não existe', { faixas: 'teste/nao-existe/' }], ['partitura de outra história', { id: 'teste_outra' }]]) {
      const h = historia(extra);
      ({ ctx, page, erros } = await abrir(browser, base, { historias: [h] }));
      await page.click('nav.tabs button[data-tela=acervo]');
      await page.click('#lista-acervo .hist[data-id=' + h.id + ']'); await page.waitForTimeout(1200);
      conf(await page.evaluate(() => !document.body.classList.contains('com-faixas')) && (await page.$$('#lt-texto .fx-fala')).length === 0 && (await page.$$('#lt-texto .fr')).length >= 3, 'CA10 ' + nome + ': abre no leitor comum, com o texto');
      await page.click('#btn-play');
      await page.waitForFunction(() => (window.__falas || []).length >= 1, null, { timeout: 8000 }).catch(() => {});
      conf(/sino/.test((await page.evaluate(() => (window.__falas || []).join(' ')))), 'CA10 ' + nome + ': lê com a voz do aparelho');
      conf(erros.length === 0, 'CA10 ' + nome + ': sem erro' + (erros.length ? ': ' + erros.join(' | ') : ''));
      await ctx.close();
    }

    console.log('8. História que já está no aparelho ganha as faixas quando o acervo traz');
    {
      const semFaixas = historia(); delete semFaixas.faixas;
      ({ ctx, page, erros } = await abrir(browser, base, { historias: [semFaixas], acervo: [historia({ capa: PASTA + 'capa.jpg' })] }));
      await page.waitForTimeout(800);
      const g2 = await guardada(page);
      conf(g2 && g2.faixas === PASTA && g2.capa === PASTA + 'capa.jpg', 'CA13 a história do aparelho recebe a pasta das faixas e a capa');
      await ctx.close();
      const semF = historia(); delete semF.faixas;
      ({ ctx, page, erros } = await abrir(browser, base, { historias: [historia({ capa: PASTA + 'capa.jpg', posFrase: 5, frasesTotal: 12 })], acervo: [semF] }));
      await page.waitForTimeout(800);
      const g3 = await guardada(page);
      conf(g3 && !g3.faixas && !g3.capa && !g3.posFrase, 'CA14 o acervo retirou as faixas: a história do aparelho volta a ser comum');
      await ctx.close();
    }

    console.log('9. Sem internet, depois de ouvida uma vez');
    {
      const c3 = await browser.newContext({ serviceWorkers: 'allow' });
      await c3.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
      await semear(c3, { ch_config: { motorVoz: 'nativo', carregarGithub: false, saudarAntes: false }, ch_historias: [historia()] });
      const p3 = await c3.newPage();
      await p3.goto(base + '/index.html');
      await p3.evaluate(() => navigator.serviceWorker.ready); await p3.waitForTimeout(1500);
      await p3.reload(); await p3.waitForTimeout(1200);
      await abrirHistoria(p3);
      await p3.click('#btn-play');
      await p3.waitForFunction(() => /fim da história/.test(document.querySelector('#leitor-status').textContent), null, { timeout: 20000 }).catch(() => {});
      await p3.click('#btn-fechar-leitor'); await p3.waitForTimeout(600);
      const gaveta = await p3.evaluate(() => caches.open('dgo-contador-musicas-v1').then((c) => c.keys()).then((k) => k.map((r) => r.url.replace(/^.*\/(teste|musicas)\//, '$1/'))));
      conf(['vozes.mp3', 'efeitos.mp3', 'partitura.json', 'capa.jpg'].every((a) => gaveta.includes('teste/faixas-exemplo/' + a)), 'CA11 faixas, partitura e capa ficam na gaveta que não se apaga a cada versão');
      await c3.setOffline(true);
      await p3.reload(); await p3.waitForTimeout(1200);
      await abrirHistoria(p3);
      conf(await p3.evaluate(() => document.body.classList.contains('com-faixas')), 'CA11 sem internet, a história abre no modo de faixas');
      await p3.click('#btn-play');
      const tocou = await p3.waitForFunction(() => { const a = Array.from(document.querySelectorAll('#lt-texto .fr.now')); return a.length === 1; }, null, { timeout: 8000 }).then(() => true).catch(() => false);
      conf(tocou, 'CA11 sem internet, toca e o texto acompanha');
      await p3.click('#btn-avancar-fr'); await p3.waitForTimeout(700);
      const t3 = await p3.evaluate(() => { const a = Array.from(document.querySelectorAll('#lt-texto .fr.now')).map((x) => x.textContent).join(''); return a; });
      conf(/Quem tocou o sino/.test(t3), 'CA11 sem internet, ⏭ pula para a fala seguinte (a gaveta entrega pedaços)');
      const ped = await p3.evaluate(() => fetch('teste/faixas-exemplo/vozes.mp3', { headers: { Range: 'bytes=100-199' } }).then((r) => r.arrayBuffer().then((b) => ({ st: r.status, cr: r.headers.get('content-range'), n: b.byteLength }))));
      conf(ped.st === 206 && ped.n === 100 && /^bytes 100-199\/\d+$/.test(ped.cr || ''), 'CA11 a gaveta responde o pedaço pedido (206, ' + ped.n + ' bytes, ' + ped.cr + ')');
      await c3.close();
    }

    console.log('10. Casos achados na revisão do código');
    {
      // vozes fora do ar: cai no leitor comum; efeitos fora do ar: toca sem eles
      ({ ctx, page, erros } = await abrir(browser, base, { falta: ['vozes.mp3'] }));
      await abrirHistoria(page); await page.click('#btn-play'); await page.waitForTimeout(1500);
      conf(await page.evaluate(() => !document.body.classList.contains('com-faixas') && document.querySelectorAll('#lt-texto .fx-fala').length === 0 && document.querySelectorAll('#lt-texto .fr').length >= 3), 'CA15 a faixa de vozes não toca: a história volta ao leitor comum');
      await ctx.close();
      ({ ctx, page, erros } = await abrir(browser, base, { falta: ['efeitos.mp3'] }));
      await abrirHistoria(page); await page.click('#btn-play');
      let e = await esperar(page, (x) => x.tv > 1.3);
      conf(e.tv > 1.3 && e.pv === false && e.agora.length === 1 && erros.length === 0, 'CA15 sem a faixa de efeitos, a história toca assim mesmo');
      await ctx.close();
      // partitura com defeito que passa na conferência
      ({ ctx, page, erros } = await abrir(browser, base, { partitura: (j) => { j.faixas.efeitos.sons = [null]; } }));
      await abrirHistoria(page);
      conf(await page.evaluate(() => !document.body.classList.contains('com-faixas') && document.querySelector('#leitor').classList.contains('on') && document.querySelectorAll('#lt-texto .fr').length >= 3), 'CA16 partitura com defeito: abre no leitor comum');
      conf(erros.length === 0, 'CA16 sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
      await ctx.close();
      // a partitura demora e a pessoa vai para outra aba
      ({ ctx, page, erros } = await abrir(browser, base, { partitura: () => {}, atraso: 1500 }));
      await page.click('nav.tabs button[data-tela=acervo]');
      await page.click('#lista-acervo .hist[data-id=teste_faixas]'); await page.waitForTimeout(200);
      await page.click('nav.tabs button[data-tela=inicio]'); await page.waitForTimeout(2200);
      conf(await page.evaluate(() => !document.querySelector('#leitor').classList.contains('on')), 'CA17 a partitura chegou depois que a pessoa trocou de aba: a história não abre sozinha');
      await ctx.close();
      // tocar numa fala da segunda metade sem dar play não conta leitura
      ({ ctx, page, erros } = await abrir(browser, base));
      await abrirHistoria(page);
      await page.click('#lt-texto .fx-fala:nth-of-type(3) .fr'); await page.waitForTimeout(400);
      await page.click('#btn-fechar-leitor'); await page.waitForTimeout(400);
      let g = await guardada(page);
      conf(g && !g.leituras, 'CA18 tocar numa fala sem ouvir não conta como leitura');
      await ctx.close();
      // duração da partitura maior que a faixa de vozes: depois do fim não sobra "parou no meio"
      ({ ctx, page, erros } = await abrir(browser, base, { partitura: (j) => { j.duracao = 14; } }));
      await abrirHistoria(page);
      await page.click('#lt-texto .fx-fala:nth-of-type(3) .fr'); await page.waitForTimeout(200);
      await page.click('#btn-play');
      await esperar(page, (x) => /fim da história/.test(x.status), 9000);
      await page.click('#btn-fechar-leitor'); await page.waitForTimeout(400);
      g = await guardada(page);
      conf(g && g.lida === true && !g.posFrase, 'CA19 depois do fim, fechar não guarda ponto de retomada (' + (g && g.posFrase) + ')');
      await ctx.close();
    }

    console.log('11. Tela bloqueada do celular: capa, posição e botões');
    {
      const telaBloqueada = (page) => page.evaluate(() => { const m = navigator.mediaSession.metadata;
        return { titulo: m && m.title, capa: m && m.artwork && m.artwork[0] ? m.artwork[0].src.replace(/^https?:\/\/[^/]+\//, '') : '', pos: window.__pos, pular: typeof window.__acoes.seekto }; });
      const COMUM = Object.assign(historia(), { id: 'teste_comum', titulo: 'A lua de papel', faixas: undefined });
      ({ ctx, page, erros } = await abrir(browser, base, { historias: [historia(), COMUM] }));
      await abrirHistoria(page);
      await page.click('#btn-play');
      await esperar(page, (x) => x.tv > 1.2);
      let t = await telaBloqueada(page);
      conf(t.titulo === 'O sino da noite' && t.capa === 'teste/faixas-exemplo/capa.jpg', 'CA20 a tela bloqueada mostra o título e a capa da história (' + t.capa + ')');
      conf(t.pos && t.pos.duration === 12 && t.pos.position > 1 && t.pos.position <= 12, 'CA21 e a posição na história (' + JSON.stringify(t.pos) + ')');
      conf(t.pular === 'function', 'CA21 o aparelho pode pedir para pular para um ponto');
      await page.evaluate(() => window.__acoes.seekto({ seekTime: 6 })); await page.waitForTimeout(500);
      let e = await estado(page);
      conf(e.tv >= 6 && e.tv < 8, 'CA21 pular pela tela bloqueada leva a história para o ponto pedido (' + e.tv + ' s)');
      // ao sair da história em faixas, a tela bloqueada não guarda nada dela; a história comum segue como sempre
      await page.click('#btn-fechar-leitor'); await page.waitForTimeout(400);
      t = await telaBloqueada(page);
      conf(!t.titulo && !t.capa && !t.pos && t.pular !== 'function', 'CA22 ao sair da história em faixas, a tela bloqueada fica sem a capa, a posição e o pular dela');
      await page.click('#lista-acervo .hist[data-id=teste_comum]'); await page.waitForTimeout(900);
      await page.click('#btn-play'); await page.waitForTimeout(1200);
      t = await telaBloqueada(page);
      conf(!/capa\.jpg/.test(t.capa) && t.pular !== 'function' && !t.pos, 'CA22 e a história comum aberta em seguida (voz do aparelho) segue sem capa, posição nem pular (' + (t.capa || 'sem capa') + ')');
      conf(erros.length === 0, 'sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
      await ctx.close();
      // história em faixas sem a capa: fica o ícone do app
      ({ ctx, page, erros } = await abrir(browser, base, { falta: ['capa.jpg'] }));
      await abrirHistoria(page);
      await page.click('#btn-play');
      await esperar(page, (x) => x.tv > 0.8);
      t = await telaBloqueada(page);
      conf(/icone-180\.png$/.test(t.capa), 'CA23 história em faixas sem capa: a tela bloqueada mostra o ícone do app (' + t.capa + ')');
      await ctx.close();
      // achados da revisão independente da 1.30.2
      ({ ctx, page, erros } = await abrir(browser, base, { capaLenta: 2500 }));
      await abrirHistoria(page);
      await page.click('#btn-play');
      await esperar(page, (x) => x.tv > 0.4);
      t = await telaBloqueada(page);
      const antes = t.capa;
      await page.waitForFunction(() => { const m = navigator.mediaSession.metadata; return m && m.artwork[0] && /capa\.jpg$/.test(m.artwork[0].src); }, null, { timeout: 6000 }).catch(() => {});
      t = await telaBloqueada(page);
      conf(/icone-180\.png$/.test(antes) && /capa\.jpg$/.test(t.capa), 'CA24 capa que chega depois de a história começar: a tela bloqueada troca o ícone pela capa (' + antes + ' → ' + t.capa + ')');
      await page.click('#btn-play'); await page.waitForTimeout(400);
      await page.evaluate(() => window.__acoes.seekto({ seekTime: 3 })); await page.waitForTimeout(500);
      t = await telaBloqueada(page);
      conf(t.pos && Math.abs(t.pos.position - 3) < 0.3, 'CA25 pausada, pular pela tela bloqueada: a posição nova vai para o aparelho (' + (t.pos && t.pos.position) + ')');
      await ctx.close();
      ({ ctx, page, erros } = await abrir(browser, base, { celularAntigo: true }));
      await abrirHistoria(page);
      await page.click('#btn-play');
      await esperar(page, (x) => x.tv > 0.8);
      const antigo = await page.evaluate(() => ({ titulo: (navigator.mediaSession.metadata || {}).title, play: typeof window.__acoes.play, pause: typeof window.__acoes.pause, prox: typeof window.__acoes.nexttrack }));
      conf(antigo.titulo === 'O sino da noite' && antigo.play === 'function' && antigo.pause === 'function' && antigo.prox === 'function', 'CA26 celular sem "pular" nem posição: título e botões tocar, pausar e próxima continuam (' + JSON.stringify(antigo) + ')');
      conf(erros.length === 0, 'sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
      await ctx.close();
    }

    console.log('12. A primeira história pública em faixas: "O barulho no quintal" (vozes abertas)');
    {
      const RAIZ = path.join(__dirname, '..'), ID = 'h_barulho_no_quintal', PASTA_H = 'faixas/' + ID + '/';
      const acervo = JSON.parse(fs.readFileSync(path.join(RAIZ, 'historias.json'), 'utf8'));
      const h = acervo.historias.find((x) => x.id === ID);
      conf(!!h && h.faixas === PASTA_H, 'CA27 a história está no acervo e aponta para a pasta dela');
      let pt = null; try { pt = JSON.parse(fs.readFileSync(path.join(RAIZ, PASTA_H, 'partitura.json'), 'utf8')); } catch (e) {}
      const falas = pt ? pt.faixas.vozes.falas : [];
      conf(!!pt && pt.formato === 'partitura/1' && pt.id === ID && pt.duracao > 60 && falas.length === 11, 'CA27 a partitura é do formato do app, da história certa, com as 11 falas');
      const arqs = pt ? [pt.faixas.vozes.arquivo, pt.faixas.efeitos.arquivo, pt.faixas.musica.arquivo, 'capa.jpg'] : [];
      conf(arqs.length === 4 && arqs.every((a) => fs.existsSync(path.join(RAIZ, a.indexOf('musicas/') === 0 ? a : PASTA_H + a))), 'CA27 vozes, efeitos, música e capa existem (' + arqs.join(', ') + ')');
      conf(!!h && falas.length > 0 && falas.every((f) => h.texto.indexOf(f.texto) >= 0), 'CA28 o texto da história (leitor comum, busca) traz todas as falas da partitura');
      conf(!!pt && falas.every((f, i) => i === 0 || f.t >= falas[i - 1].fim) && falas[falas.length - 1].fim <= pt.duracao, 'CA27 as falas não se atropelam e cabem na duração');
      conf(!!pt && /Kokoro/.test(JSON.stringify(pt.producao || {})) && !/elevenlabs|voice_id/i.test(JSON.stringify(pt)), 'CA29 a produção diz de onde veio cada coisa, e nada vem da ElevenLabs');
      conf(/Kokoro/.test(fs.readFileSync(path.join(RAIZ, 'CREDITOS.md'), 'utf8')) && /freesound\.org\/people\/MrFossy/.test(fs.readFileSync(path.join(RAIZ, 'CREDITOS.md'), 'utf8')), 'CA29 os créditos do app citam as vozes abertas e os efeitos');
      if (h && pt) {
        ({ ctx, page, erros } = await abrir(browser, base, { acervo, historias: [] }));
        await page.click('nav.tabs button[data-tela=acervo]');
        await page.waitForSelector('#lista-acervo .hist[data-id=' + ID + ']', { timeout: 6000 }).catch(() => {});
        await page.click('#lista-acervo .hist[data-id=' + ID + ']'); await page.waitForTimeout(1200);
        const tela = await page.evaluate(() => ({ falas: document.querySelectorAll('#lt-texto .fx-fala').length, sons: document.querySelectorAll('#lt-texto .fx-som').length,
          capa: (document.querySelector('#lt-texto .fx-capa img') || {}).naturalWidth || 0, quem: Array.from(new Set(Array.from(document.querySelectorAll('#lt-texto .fx-quem')).map((e) => e.textContent.split(' · ')[0]))) }));
        conf(tela.falas === 11 && tela.sons === 5 && tela.capa > 0, 'CA30 abre em faixas: 11 falas, 5 sons e a capa (' + JSON.stringify(tela) + ')');
        conf(['Narrador', 'Mamãe', 'Papai', 'Tito', 'Lia'].every((n) => tela.quem.includes(n)), 'CA30 com o nome de quem fala (' + tela.quem.join(', ') + ')');
        await page.click('#btn-play'); await page.waitForTimeout(5000);
        const som = await page.evaluate(() => Object.keys(window.__el).map((n) => ({ n, t: Math.round(window.__el[n].currentTime * 100) / 100, p: window.__el[n].paused, g: window.__g[n] ? Math.round(window.__g[n].gain.value * 100) / 100 : null })));
        const dela = som.filter((x) => ['vozes.mp3', 'efeitos.mp3', 'musica.mp3'].includes(x.n)), doApp = som.filter((x) => !dela.includes(x));
        const ts = dela.map((x) => x.t);
        conf(dela.length === 3 && dela.every((x) => !x.p && x.t > 3) && Math.max(...ts) - Math.min(...ts) < 0.3, 'CA30 as três faixas tocam juntas (' + JSON.stringify(dela) + ')');
        conf(doApp.every((x) => x.p), 'CA30 e a música de fundo do app fica calada (' + (doApp.map((x) => x.n).join(', ') || 'nenhuma') + ')');
        const tb = await page.evaluate(() => { const m = navigator.mediaSession.metadata; return { t: m && m.title, c: m && m.artwork[0] && m.artwork[0].src.replace(/^https?:\/\/[^/]+\//, '') }; });
        conf(tb.t === 'O barulho no quintal' && tb.c === PASTA_H + 'capa.jpg', 'CA30 a tela bloqueada mostra o título e a capa (' + JSON.stringify(tb) + ')');
        conf(erros.length === 0, 'sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
        await ctx.close();
      }
    }

    console.log('13. Volume da música ao alcance da mão, na história em faixas (1.32.1; desde a 1.32.2 o controle é do Manual)');
    {
      ({ ctx, page, erros } = await abrir(browser, base, { partitura: SO_A_ULTIMA_FALA, cfg: { modoMusica: 'manual' } }));
      await abrirHistoria(page);
      const ctl = await page.evaluate(() => { const r = document.querySelector('#rng-musica-leitor'); return r ? { visivel: r.offsetParent !== null, valor: r.value } : null; });
      conf(!!ctl && ctl.visivel && ctl.valor === '60', 'CA32 na história há um controle de volume da música, no volume guardado (' + JSON.stringify(ctl) + ')');
      await page.click('#btn-play');
      await esperar(page, (x) => x.tv > 0.3);
      const mexeu = await mexer(page, '#rng-musica-leitor', 30);
      let e = await esperar(page, (x) => x.tv > 3 && x.tv < 4);
      conf(mexeu && perto(e.gm, 0.275), 'CA32 baixar o controle para 30 baixa a música da história: perto de 0,28 sem fala (' + e.gm + ')');
      e = await esperar(page, (x) => x.tv > 9.6 && x.tv < 10.9, 12000);
      conf(mexeu && perto(e.gm, 0.275), 'CA32/CA40 e continua perto de 0,28 durante a fala: no Manual a música não abaixa (' + e.gm + ')');
      const c = await page.evaluate(() => JSON.parse(localStorage.getItem('ch_config')));
      conf(mexeu && c.volMusica === 30, 'CA32 o volume escolhido fica guardado (' + c.volMusica + ')');
      const cfgTela = await page.evaluate(() => ({ v: document.querySelector('#rng-musica').value, l: document.querySelector('#lbl-musica').textContent }));
      conf(mexeu && cfgTela.v === '30' && cfgTela.l === '30', 'CA32 o controle de Configurações acompanha (' + JSON.stringify(cfgTela) + ')');
      conf(erros.length === 0, 'sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
      await ctx.close();
    }

    console.log('14. Sem cortes secos na música (1.32.1)');
    {
      const DO_APP = 'happy-whistling-ukulele.mp3', DELA = 'infinite-peace.mp3';
      const ganhoDe = (nome) => page.evaluate((n) => window.__g[n] ? window.__g[n].gain.value : 0, nome);
      ({ ctx, page, erros } = await abrir(browser, base, { partitura: SO_A_ULTIMA_FALA }));
      await page.keyboard.press('Shift');   // o primeiro toque (ou tecla) começa a música do app
      await page.waitForFunction((n) => window.__g[n] && window.__g[n].gain.value > 0.42, DO_APP, { timeout: 8000 }).catch(() => {});
      await page.click('nav.tabs button[data-tela=acervo]');
      let antes = await ganhoDe(DO_APP);
      let m = medir(page, DO_APP, 2600, 'com-faixas');
      await page.click('#lista-acervo .hist[data-id=teste_faixas]');
      let l = await m;
      conf(antes > 0.42 && !em(l, 500).p && em(l, 500).g >= antes * 0.25 && !em(l, 1000).p, 'CA34 ao abrir a história, a música do app desce aos poucos: meio segundo depois ainda toca, mais baixa (de ' + Math.round(antes * 100) / 100 + ' para ' + em(l, 500).g + '), e com 1 s ainda não parou');
      conf(l.length > 0 && l[l.length - 1].p && l[l.length - 1].g < antes * 0.1, 'CA34 e só então para (' + JSON.stringify(l[l.length - 1]) + ')');

      m = medir(page, DELA, 2600);
      await page.click('#btn-play');
      l = await m;
      conf(l.length > 0 && l[0].g < 0.1 && em(l, 1000).g > 0.2 && em(l, 1000).g < 0.5, 'CA35 no primeiro play a música da história entra do zero e vai subindo (' + (l[0] || {}).g + ' no começo, ' + em(l, 1000).g + ' com 1 s)');
      conf(l.length > 0 && perto(l[l.length - 1].g, 0.55) && !l[l.length - 1].p, 'CA35 e chega ao nível cheio, 0,55, num trecho sem fala (' + (l[l.length - 1] || {}).g + ')');

      antes = await ganhoDe(DELA);
      m = medir(page, DELA, 1400);
      await page.click('#btn-play');   // pausa
      l = await m;
      conf(!em(l, 400).p && em(l, 400).g < antes * 0.8, 'CA36 ao pausar, a música desce antes de parar: 0,4 s depois ainda toca, mais baixa (de ' + Math.round(antes * 100) / 100 + ' para ' + em(l, 400).g + ')');
      conf(l.length > 0 && l[l.length - 1].p && (await estado(page)).pv === true, 'CA36 e para depois da descida, com as vozes já paradas');

      m = medir(page, DELA, 1900);
      await page.click('#btn-play');   // continua
      l = await m;
      const volta = l.findIndex((x) => !x.p), depois = volta < 0 ? {} : (l.find((x) => x.t >= l[volta].t + 250) || {});
      conf(volta >= 0 && l[volta].g < 0.2 && depois.g > 0.1 && depois.g < 0.5, 'CA37 ao continuar, a música volta do zero e sobe (' + (l[volta] || {}).g + ' na volta, ' + depois.g + ' um quarto de segundo depois)');
      conf(volta >= 0 && perto(l[l.length - 1].g, 0.55), 'CA37 e chega de novo ao nível cheio (' + (l[l.length - 1] || {}).g + ')');

      await esperar(page, (x) => x.tv > 7.55, 9000);
      l = await medir(page, DELA, 1700);
      const t50 = (l.find((x) => x.g < 0.5) || {}).t, t25 = (l.find((x) => x.g < 0.25) || {}).t;
      conf(t50 >= 0 && t25 - t50 >= 400, 'CA38 quando a fala vai começar, a música abaixa sem degrau: leva mais de 0,4 s de 0,50 a 0,25 (' + (t25 - t50) + ' ms)');

      antes = await ganhoDe(DELA);
      m = medir(page, DELA, 1400);
      await page.click('#btn-fechar-leitor');
      l = await m;
      conf(!em(l, 400).p && em(l, 400).g < antes, 'CA36 ao sair da história tocando, a música desce antes de parar (0,4 s depois ainda toca, em ' + em(l, 400).g + ')');
      conf(l.length > 0 && l[l.length - 1].p, 'CA36 e para depois da descida');
      conf(erros.length === 0, 'sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
      await ctx.close();
    }

    console.log('15. Volume da música: Automático, Manual e Desligada, na história em faixas (1.32.2)');
    {
      const DELA = 'infinite-peace.mp3', TOPO = ['#btn-fechar-leitor', '#btn-inicio-leitor', '#btn-musica-leitor', '#btn-fav', '#btn-menu-hist'];
      const MODOS = ['auto', 'manual', 'desligada'].map((m) => '#modo-musica-leitor button[data-modo=' + m + ']');
      const tela = () => page.evaluate(() => { const v = (s) => { const el = document.querySelector(s); return !!el && el.offsetParent !== null; };
        return { on: Array.from(document.querySelectorAll('#modo-musica-leitor button.on')).map((b) => b.dataset.modo).join(','),
          botoes: Array.from(document.querySelectorAll('#modo-musica-leitor button')).map((b) => b.textContent.trim()).join('|'),
          rng: v('#rng-musica-leitor'), valor: (document.querySelector('#rng-musica-leitor') || {}).value, txt: (document.querySelector('#vol-musica-leitor') || {}).innerText || '',
          cabe: (() => { const c = document.querySelector('#vol-musica-leitor'); return !!c && c.scrollWidth <= c.clientWidth + 1; })(),
          linha: new Set(['#btn-fechar-leitor', '#btn-inicio-leitor', '#btn-musica-leitor', '#btn-fav', '#btn-menu-hist'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top))).size,
          nota: document.querySelector('#btn-musica-leitor').textContent, topo: (document.querySelector('#btn-musica-topo') || {}).textContent,
          cfg: JSON.parse(localStorage.getItem('ch_config')) }; });
      const som = () => page.evaluate((n) => { const el = window.__el[n]; return el ? { a: window.__rms(el.__antes), d: window.__rms(el.__depois), g: window.__g[n].gain.value } : {}; }, DELA);

      // o volume guardado é 30: no Automático ele não vale
      ({ ctx, page, erros } = await abrir(browser, base, { partitura: SO_A_ULTIMA_FALA, cfg: { volMusica: 30 }, largura: 360, altura: 740 }));
      await abrirHistoria(page);
      let t = await tela();
      conf(t.on === 'auto' && t.botoes === 'Automático|Manual|Desligada', 'CA39 na história há três posições, Automático, Manual e Desligada, e o padrão é Automático (' + t.botoes + '; ligada: ' + t.on + ')');
      conf(!t.rng && /Volume da música: automático/.test(t.txt), 'CA39 no Automático o controle deslizante não aparece e o texto diz "Volume da música: automático" (' + JSON.stringify(t.txt) + ')');
      let f = await fora(page, TOPO.concat(MODOS));
      conf(f.length === 0 && t.cabe && t.linha === 1, 'CA39 em 360 px tudo aparece, nada passa da borda e os botões do alto continuam na mesma linha' + (f.length ? ' — fora: ' + f.join(', ') : ''));
      await page.click('#btn-play');
      let e = await esperar(page, (x) => x.tv > 3 && x.tv < 4);
      conf(perto(e.gm, 0.55), 'CA39 no Automático o volume guardado (30) não vale: a música fica no nível de sempre, 0,55 sem fala (' + e.gm + ')');
      const trocou = await tocarEm(page, MODOS[1]);
      t = await tela();
      conf(trocou && t.on === 'manual' && t.rng && t.valor === '30' && !/automático/.test(t.txt), 'CA40 tocar em Manual mostra o controle deslizante, no volume guardado (' + JSON.stringify({ on: t.on, rng: t.rng, valor: t.valor }) + ')');
      conf(trocou && t.cfg.modoMusica === 'manual', 'CA40 a escolha fica guardada (' + t.cfg.modoMusica + ')');
      f = await fora(page, TOPO.concat(MODOS, ['#rng-musica-leitor']));
      conf(trocou && f.length === 0 && t.cabe && t.linha === 1, 'CA40 em 360 px o controle deslizante cabe' + (f.length ? ' — fora: ' + f.join(', ') : ''));
      e = await esperar(page, (x) => x.tv > 6.6 && x.tv < 7.7);
      conf(trocou && perto(e.gm, 0.275), 'CA40 no Manual vale o controle: 30 leva a música a perto de 0,28 (' + e.gm + ')');
      e = await esperar(page, (x) => x.tv > 9.8 && x.tv < 10.8, 12000);
      const s = await som();
      conf(trocou && perto(e.gm, 0.275), 'CA40 no Manual a música NÃO abaixa enquanto alguém fala (' + e.gm + ')');
      conf(trocou && s.a > 0.001 && Math.abs(s.d / s.a / s.g - 1) < 0.1, 'CA40 no Manual não há nivelamento: o que sai é a música vezes o ganho, mais nada (fator ' + Math.round(s.d / s.a / s.g * 100) / 100 + ')');
      conf(erros.length === 0, 'sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
      await ctx.close();

      ({ ctx, page, erros } = await abrir(browser, base, { partitura: SO_A_ULTIMA_FALA, largura: 360, altura: 740 }));
      await abrirHistoria(page);
      await page.click('#btn-play');
      await esperar(page, (x) => x.tv > 2.5);
      const desligou = await tocarEm(page, MODOS[2]);
      await page.waitForTimeout(1800);
      e = await estado(page); t = await tela(); let so = await som();
      conf(desligou && e.gm === 0 && so.d < 0.0005 && e.pv === false, 'CA41 Desligada: a música da história fica sem som e as vozes seguem (ganho ' + e.gm + ', saída ' + so.d + ')');
      conf(desligou && t.on === 'desligada' && t.nota === '🔇' && t.topo === '🔇' && t.cfg.musica === false, 'CA41 o botão 🎶 acompanha (🔇 na história e no topo) e fica guardado (' + JSON.stringify({ on: t.on, nota: t.nota, topo: t.topo, musica: t.cfg.musica }) + ')');
      conf(desligou && !t.rng && !/automático/.test(t.txt), 'CA41 desligada, não aparece nem o controle deslizante nem o texto do automático');
      await page.click('#btn-musica-leitor');
      t = await tela();
      conf(desligou && t.on === 'auto' && t.nota === '🎶' && t.topo === '🎶' && t.cfg.musica === true, 'CA41 o botão 🎶 liga de novo, na posição em que estava (' + t.on + ')');
      e = await esperar(page, (x) => x.gm > 0.3 || x.tv > 7.6);
      conf(desligou && e.gm > 0.3, 'CA41 e a música volta (' + e.gm + ')');
      await page.click('#btn-musica-leitor');
      const ligou = await tocarEm(page, MODOS[1]);
      t = await tela();
      conf(ligou && t.on === 'manual' && t.nota === '🎶' && t.cfg.musica === true && t.cfg.modoMusica === 'manual' && t.rng, 'CA41 com a música desligada, tocar em Manual liga a música no Manual (' + JSON.stringify({ on: t.on, nota: t.nota }) + ')');
      conf(erros.length === 0, 'sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
      await ctx.close();
    }

    console.log('16. Automático: o app mede a música e leva todas ao mesmo nível (1.32.2)');
    {
      // trilhas de teste (teste/faixas-exemplo/LEIA-ME.md): o mesmo tom, uma 12 dB mais forte que a outra, e a forte com 5 s de silêncio
      const ALVO = -38, r2 = (x) => Math.round(x * 100) / 100;
      const SEM_FALA = (arquivo) => (j) => { j.faixas.musica = { arquivo, t: 0, fim: 12 }; j.faixas.vozes.falas = [{ t: 11.4, fim: 11.9, quem: 'narrador', texto: 'Fim.' }]; };
      const tocarEOuvir = async (arquivo) => {
        ({ ctx, page, erros } = await abrir(browser, base, { partitura: SEM_FALA(arquivo) }));
        await abrirHistoria(page);
        const m = ouvir(page, arquivo, 10700);
        await page.click('#btn-play');
        const l = await m;
        conf(erros.length === 0, arquivo + ': sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
        await ctx.close();
        return l;
      };
      const forte = await tocarEOuvir('tom-forte.mp3'), fraco = await tocarEOuvir('tom-fraco.mp3');
      const af = nivel(forte, 'a', 8, 10.6), aq = nivel(fraco, 'a', 8, 10.6), nf = nivel(forte, 'd', 8, 10.6), nq = nivel(fraco, 'd', 8, 10.6);
      conf(af !== null && aq !== null && Math.abs(af - aq - 12) < 1.5, 'as duas trilhas de teste são o mesmo tom, uma 12 dB mais forte que a outra (' + af + ' dB e ' + aq + ' dB, antes do ganho)');
      conf(nf !== null && nq !== null && Math.abs(nf - nq) <= 3, 'CA42 depois de 8 s, na saída, as duas ficam a no máximo 3 dB uma da outra (' + nf + ' dB e ' + nq + ' dB; diferença ' + r2(Math.abs(nf - nq)) + ' dB)');
      conf(nf !== null && nq !== null && Math.abs(nf - ALVO) <= 3 && Math.abs(nq - ALVO) <= 3, 'CA42 e as duas a no máximo 3 dB do alvo, ' + ALVO + ' dB (' + nf + ' dB e ' + nq + ' dB)');

      for (const [nome, l] of [['forte', forte], ['fraca', fraco]]) {
        const fs2 = fatores(l), v = fs2.map((x) => x.f), min = Math.min(...v), max = Math.max(...v);
        conf(v.length > 60 && min >= 0.5 * 0.97 && max <= 2 * 1.03, 'CA43 trilha ' + nome + ': o fator nunca sai dos limites, 0,5 a 2 (de ' + r2(min) + ' a ' + r2(max) + ', em ' + v.length + ' leituras)');
        let pares = 0, pior = 0;
        for (let i = 1; i < fs2.length; i++) { if (fs2[i].dt > 130) continue; pares++; pior = Math.max(pior, Math.abs(fs2[i].f - fs2[i - 1].f) / fs2[i - 1].f); }
        conf(pares > 50 && pior < 0.15, 'CA43 trilha ' + nome + ': sem degrau, duas leituras seguidas (100 ms) nunca diferem 15 % (a maior diferença: ' + Math.round(pior * 1000) / 10 + ' %, em ' + pares + ' pares)');
      }
      const pf = fatores(forte), pq = fatores(fraco);
      const f0 = (pf[0] || {}).f, f9 = (pf[pf.length - 1] || {}).f, q9 = (pq[pq.length - 1] || {}).f;
      conf(f0 > 0.7 && f9 < 0.62, 'CA43 a trilha forte é abaixada aos poucos: o fator ainda está a caminho quando a música entra e chega perto de 0,54 (' + r2(f0) + ' → ' + r2(f9) + ')');
      conf(q9 > 1.7, 'CA43 a trilha fraca é levantada (fator ' + r2(q9) + ')');

      const sil = await tocarEOuvir('tom-com-silencio.mp3');
      const calada = sil.filter((x) => x.t > 4.5 && x.t < 8.5 && x.a < 0.001).length;
      const fs3 = fatores(sil, 0.03), antes = fs3.filter((x) => x.t < 3.9).pop(), depois = fs3.find((x) => x.t > 9.15);
      conf(calada >= 20, 'a trilha de teste fica mesmo em silêncio no meio (' + calada + ' leituras abaixo de 0,001)');
      conf(!!antes && !!depois && depois.f < antes.f * 1.15 && depois.f > antes.f * 0.85, 'CA44 música em silêncio não faz o fator disparar: quando o som volta, o fator é o de antes do silêncio (' + r2((antes || {}).f) + ' antes, ' + r2((depois || {}).f) + ' depois)');
      conf(!!antes && antes.f < 0.75, 'CA44 (e antes do silêncio o nivelamento já tinha agido: fator ' + r2((antes || {}).f) + ')');

      // CA47: a trilha que a produção gravou mais baixa na fala (aqui, 9 dB abaixo do segundo 5 em diante) continua mais baixa:
      // o nivelamento acerta o volume da trilha inteira, não desfaz o sobe e desce gravado nela
      const aba = await tocarEOuvir('tom-que-abaixa.mp3');
      const fa = fatores(aba, 0.005), f4 = fa.filter((x) => x.t < 4.8).pop(), f10 = fa.filter((x) => x.t < 10.5).pop();
      const alto = nivel(aba, 'd', 3, 4.8), baixo = nivel(aba, 'd', 8.5, 10.5);
      conf(!!f4 && !!f10 && f10.f < f4.f * 1.6, 'CA47 o fator não corre atrás do trecho mais baixo da trilha (' + r2((f4 || {}).f) + ' antes, ' + r2((f10 || {}).f) + ' cinco segundos depois de ela abaixar)');
      conf(alto !== null && baixo !== null && alto - baixo > 5, 'CA47 e o trecho gravado 9 dB mais baixo continua bem mais baixo na saída (' + r2(alto) + ' dB e ' + r2(baixo) + ' dB)');
    }

    console.log('17. História em capítulos: o nome do livro em destaque na tela da história (1.32.2)');
    {
      const LIVRO = 'O livro do sino e o mistério da noite mais comprida do mundo';   // comprido de propósito: tem de caber em 360 px
      const TOPO = ['#btn-fechar-leitor', '#btn-inicio-leitor', '#btn-musica-leitor', '#btn-fav', '#btn-menu-hist'];
      const cap1 = historia({ titulo: 'Capítulo 1 — O sino', serie: LIVRO, ordem: 1 });
      const cap2 = Object.assign(historia({ id: 'teste_cap2', titulo: 'Capítulo 2 — A lua', serie: LIVRO, ordem: 2 }), { faixas: undefined });
      const solta = Object.assign(historia({ id: 'teste_solta', titulo: 'A lua de papel' }), { faixas: undefined });
      ({ ctx, page, erros } = await abrir(browser, base, { historias: [cap1, cap2, solta], largura: 360, altura: 740 }));
      await page.click('nav.tabs button[data-tela=acervo]');
      const abrirCap = async (id) => {
        await page.evaluate((n) => { const c = Array.from(document.querySelectorAll('#lista-acervo .hist.serie')).find((e) => e.dataset.serie === n); if (c) c.click(); }, LIVRO);
        await page.waitForTimeout(500);
        await page.evaluate((i) => { const e = document.querySelector('#modal .cap-item[data-id=' + i + ']'); if (e) e.click(); }, id);
        await page.waitForTimeout(1100);
      };
      // o que aparece no alto da história: null = não existe ou não aparece
      const alto = () => page.evaluate((ss) => { const r = (q) => { const e = document.querySelector(q); if (!e || e.offsetParent === null) return null; const b = e.getBoundingClientRect();
          return { txt: e.textContent.trim(), top: b.top, left: b.left, right: b.right, letra: parseFloat(getComputedStyle(e).fontSize) }; };
        return { livro: r('#lt-livro'), h2: r('#lt-h2'), sub: r('#lt-sub'), topo: r('#leitor-titulo'), larg: window.innerWidth, rola: document.documentElement.scrollWidth > window.innerWidth + 1,
          faixas: document.body.classList.contains('com-faixas'), linha: new Set(ss.map((q) => Math.round(document.querySelector(q).getBoundingClientRect().top))).size }; }, TOPO);
      const destaque = (a) => !!a.livro && a.livro.txt === LIVRO && !!a.h2 && !!a.sub && a.livro.top < a.h2.top && a.livro.letra > a.sub.letra && a.livro.left >= 0 && a.livro.right <= a.larg + 0.5 && !a.rola;
      const resumo = (a) => JSON.stringify({ livro: a.livro && a.livro.txt, letra: a.livro && a.livro.letra, miuda: a.sub && a.sub.letra, topo: a.topo && a.topo.txt, titulo: a.h2 && a.h2.txt, sub: a.sub && a.sub.txt });

      for (const [id, titulo, n, emFaixas] of [['teste_faixas', 'Capítulo 1 — O sino', 1, true], ['teste_cap2', 'Capítulo 2 — A lua', 2, false]]) {
        await abrirCap(id);
        const a = await alto(), onde = emFaixas ? 'capítulo em faixas' : 'capítulo comum';
        conf(a.faixas === emFaixas && destaque(a), 'CA46 ' + onde + ': acima do título há uma linha de destaque com o nome do livro, maior que a linha miúda, inteira dentro de 360 px (' + resumo(a) + ')');
        conf(!!a.h2 && a.h2.txt === titulo, 'CA46 ' + onde + ': o título do capítulo continua logo abaixo (' + (a.h2 && a.h2.txt) + ')');
        const f = await fora(page, TOPO);
        conf(!!a.topo && a.topo.txt === LIVRO && f.length === 0 && a.linha === 1, 'CA46 ' + onde + ': a barra do alto mostra o nome do livro, e os botões continuam na tela, na mesma linha' + (f.length ? ' — fora: ' + f.join(', ') : ''));
        conf(!!a.sub && a.sub.txt.indexOf('capítulo ' + n + ' de 2 · ') === 0 && a.sub.txt.indexOf(LIVRO) < 0, 'CA46 ' + onde + ': a linha miúda diz "capítulo ' + n + ' de 2" e não repete o nome do livro (' + (a.sub && a.sub.txt) + ')');
        await page.click('#btn-fechar-leitor'); await page.waitForTimeout(1000);
      }
      await page.click('#lista-acervo .hist[data-id=teste_solta]'); await page.waitForTimeout(900);
      const a = await alto();
      conf(!a.livro && !!a.topo && a.topo.txt === 'A lua de papel' && !!a.h2 && a.h2.txt === 'A lua de papel' && !!a.sub && !/capítulo/.test(a.sub.txt), 'CA46 história solta: sem a linha do livro, tudo como antes (' + resumo(a) + ')');
      conf(erros.length === 0, 'sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
      await ctx.close();
    }

    console.log('18. Histórias comuns do acervo gravadas com a voz gratuita (piloto de três, 1.32.4)');
    {
      const RAIZ = path.join(__dirname, '..');
      const IDS = ['h_seed_nuvem', 'h_seed_biscoitos', 'h_26_o-rio-do-regador-e-a-teia-da'];
      const acervo = JSON.parse(fs.readFileSync(path.join(RAIZ, 'historias.json'), 'utf8'));
      const creditos = fs.readFileSync(path.join(RAIZ, 'CREDITOS.md'), 'utf8');
      const limpo = (t) => String(t).replace(/\[som:\s*[a-zà-ú]+\s*\]/gi, ' ').replace(/—/g, ' ').replace(/\s+/g, ' ').trim();
      const pts = {};
      for (const ID of IDS) {
        const PASTA_H = 'faixas/' + ID + '/', h = acervo.historias.find((x) => x.id === ID), rot = ID.replace(/^h_(seed_)?/, '').slice(0, 14);
        conf(!!h && h.faixas === PASTA_H, 'CA48 ' + rot + ': a história está no acervo e aponta para a pasta dela');
        let pt = null; try { pt = JSON.parse(fs.readFileSync(path.join(RAIZ, PASTA_H, 'partitura.json'), 'utf8')); } catch (e) {}
        pts[ID] = pt;
        const falas = pt ? pt.faixas.vozes.falas : [], mus = pt && pt.faixas.musica, ef = pt && pt.faixas.efeitos;
        conf(!!pt && pt.formato === 'partitura/1' && pt.id === ID && pt.duracao > 30 && falas.length > 5 && falas.every((f) => f.fim > f.t && f.t >= 0 && f.texto && pt.vozes[f.quem]), 'CA48 ' + rot + ': partitura do formato do app, da história certa (' + falas.length + ' falas)');
        conf(!!pt && fs.existsSync(path.join(RAIZ, PASTA_H, pt.faixas.vozes.arquivo)) && (!ef || fs.existsSync(path.join(RAIZ, PASTA_H, ef.arquivo))), 'CA48 ' + rot + ': os arquivos de vozes e de efeitos existem');
        conf(!!mus && /^musicas\/[a-z-]+\.mp3$/.test(mus.arquivo) && fs.existsSync(path.join(RAIZ, mus.arquivo)) && mus.repete === true && !fs.existsSync(path.join(RAIZ, PASTA_H, 'musica.mp3')), 'CA49 ' + rot + ': a música é um arquivo da pasta musicas/ do app, em repetição (não há cópia na pasta da história)');
        conf(!!pt && pt.capa === false && !fs.existsSync(path.join(RAIZ, PASTA_H, 'capa.jpg')), 'CA49 ' + rot + ': sem capa, e a partitura diz isso');
        conf(!!h && falas.length > 1 && falas[0].quem === 'narrador' && falas[0].texto === h.titulo, 'CA50 ' + rot + ': o narrador começa pelo título');
        let pos = 0; const naOrdem = !!h && falas.slice(1).every((f) => { const i = h.texto.indexOf(f.texto, pos); if (i < 0) return false; pos = i + f.texto.length; return true; });
        conf(naOrdem, 'CA50 ' + rot + ': cada fala é um trecho do texto da história, na ordem');
        conf(!!h && limpo(falas.slice(1).map((f) => f.texto).join(' ')) === limpo(h.texto), 'CA50 ' + rot + ': as falas dizem a história inteira, sem pular nem inventar nada');
        const marc = h ? (h.texto.match(/\[som:\s*[a-zà-ú]+\s*\]/gi) || []).filter((m) => !/som:\s*fim/i.test(m)).length : -1;
        conf(!!ef && ef.sons.length === marc && ef.sons.every((x) => x.fim > x.t && x.t >= 0 && x.fim <= pt.duracao && x.nome), 'CA51 ' + rot + ': um efeito para cada marcador de som do texto (' + marc + ')');
        conf(!!pt && falas.every((f, i) => i === 0 || f.t >= falas[i - 1].fim) && falas[falas.length - 1].fim <= pt.duracao, 'CA48 ' + rot + ': as falas não se atropelam e cabem na duração');
        conf(!!pt && /Kokoro/.test(JSON.stringify(pt.producao || {})) && !/elevenlabs|voice_id/i.test(JSON.stringify(pt)), 'CA52 ' + rot + ': a produção diz de onde veio cada coisa, e nada vem da ElevenLabs');
        conf(!!h && creditos.indexOf(h.titulo) >= 0, 'CA52 ' + rot + ': os créditos do app citam a história');
      }
      const pastas = fs.readdirSync(path.join(RAIZ, 'faixas')).filter((n) => fs.statSync(path.join(RAIZ, 'faixas', n)).isDirectory()).sort();
      const doAcervo = acervo.historias.filter((x) => x.faixas).map((x) => x.faixas.replace(/^faixas\/|\/$/g, '')).sort();
      conf(pastas.join(',') === doAcervo.join(','), 'CA48 toda pasta de faixas é de uma história do acervo, e vice-versa (' + pastas.length + ')');
      if (IDS.every((i) => pts[i])) {
        const ID = 'h_seed_biscoitos', pt = pts[ID], PASTA_H = 'faixas/' + ID + '/';
        ({ ctx, page, erros } = await abrir(browser, base, { acervo, historias: [] }));
        const durs = await page.evaluate((arqs) => Promise.all(arqs.map((a) => new Promise((ok) => { const x = new Audio(); x.preload = 'metadata'; x.onloadedmetadata = () => ok(x.duration); x.onerror = () => ok(-1); x.src = a; }))),
          IDS.flatMap((i) => ['faixas/' + i + '/vozes.mp3', 'faixas/' + i + '/efeitos.mp3']));
        conf(IDS.every((i, k) => Math.abs(durs[2 * k] - pts[i].duracao) < 1.5 && Math.abs(durs[2 * k + 1] - pts[i].duracao) < 1.5), 'CA53 as faixas de vozes e de efeitos têm a duração da partitura (' + durs.map((d) => Math.round(d)).join(', ') + ')');
        await page.click('nav.tabs button[data-tela=acervo]');
        await page.waitForSelector('#lista-acervo .hist[data-id=' + ID + ']', { timeout: 6000 }).catch(() => {});
        await page.click('#lista-acervo .hist[data-id=' + ID + ']'); await page.waitForTimeout(1200);
        const tela = await page.evaluate(() => ({ falas: document.querySelectorAll('#lt-texto .fx-fala').length, sons: document.querySelectorAll('#lt-texto .fx-som').length,
          capa: document.querySelectorAll('#lt-texto .fx-capa').length, comFaixas: document.body.classList.contains('com-faixas'),
          quem: Array.from(new Set(Array.from(document.querySelectorAll('#lt-texto .fx-quem')).map((e) => e.textContent.split(' · ')[0]))) }));
        conf(tela.comFaixas && tela.falas === pt.faixas.vozes.falas.length && tela.sons === pt.faixas.efeitos.sons.length && tela.capa === 0, 'CA54 abre em faixas no app: todas as falas, os sons e nenhum espaço de capa (' + JSON.stringify({ f: tela.falas, s: tela.sons, c: tela.capa }) + ')');
        conf(['Narrador', 'Manu', 'Vovó Nilda'].every((n) => tela.quem.includes(n)), 'CA54 com o nome de quem fala (' + tela.quem.join(', ') + ')');
        await page.click('#btn-play'); await page.waitForTimeout(5000);
        const som = await page.evaluate(() => Object.keys(window.__el).map((n) => ({ n, t: Math.round(window.__el[n].currentTime * 100) / 100, p: window.__el[n].paused, laco: window.__el[n].loop })));
        const v = som.find((x) => x.n === 'vozes.mp3'), e = som.find((x) => x.n === 'efeitos.mp3'), m = som.find((x) => x.n === pt.faixas.musica.arquivo.split('/').pop());
        conf(!!v && !!e && !v.p && !e.p && v.t > 3 && Math.abs(v.t - e.t) < 0.3, 'CA54 vozes e efeitos tocam juntos (' + JSON.stringify([v, e]) + ')');
        conf(!!m && !m.p && m.laco === true && m.t > 1, 'CA54 a música do app toca por baixo, em repetição (' + JSON.stringify(m) + ')');
        const tb = await page.evaluate(() => { const md = navigator.mediaSession.metadata; return { t: md && md.title, c: md && md.artwork[0] && md.artwork[0].src.replace(/^https?:\/\/[^/]+\//, '') }; });
        conf(tb.t === 'O Mistério dos Biscoitos que Sumiam' && /^icone-/.test(tb.c || ''), 'CA54 a tela bloqueada mostra o título e o ícone do app (' + JSON.stringify(tb) + ')');
        conf(erros.length === 0, 'sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
        await ctx.close();
      }
    }
  } finally { await fechar(); }
  console.log(falhas ? '\n' + falhas + ' falha(s).' : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
