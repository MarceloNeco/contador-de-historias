/* Teste da música de fundo (v1.28.0): abertura, escolher a história, história baixinha, fim da história, ligar/desligar,
   trocar, escolher a música, sair do app, outro som tocando e o service worker guardando para tocar sem internet.
   Tudo local (internet de mentira, voz do aparelho de mentira). Uso: node teste/musica.js
   Desde a 1.32.2 (bloco 8): as três posições do volume da música, Automático, Manual e Desligada. */
const { contexto, semear, vozDeMentira, vigiar, iniciar } = require('./comum');

const HISTORIA = { id: 'teste_1', titulo: 'Historia de teste', idade: '6-9', tema: 'lua', personagens: '', serie: '', ordem: 0,
  criadaEm: '2026-10-01T10:00:00.000Z', texto: 'Era uma vez uma estrela pequena. Ela brilhava devagar. A noite ficou calma.' };
let falhas = 0;
const conf = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) falhas++; };

// espia o <audio> da música e o volume dela (o ganho do WebAudio criado logo antes de ligar o <audio>)
function espiar() {
  const AC = window.AudioContext || window.webkitAudioContext;
  const cg = AC.prototype.createGain;
  AC.prototype.createGain = function () { const g = cg.call(this); this.__ultimo = g; return g; };
  const cm = AC.prototype.createMediaElementSource;
  AC.prototype.createMediaElementSource = function (el) { window.__mus = el; window.__ganho = this.__ultimo; return cm.call(this, el); };
  window.__oculto = false;
  Object.defineProperty(document, 'hidden', { get: () => window.__oculto, configurable: true });
}
async function abrir(browser, base, cfg, opc) {
  const { ctx } = await contexto(browser, base, opc);
  await vozDeMentira(ctx);
  await ctx.addInitScript(espiar);
  await ctx.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const e = document.createElement('style'); e.textContent = '#assist-balao,#assist-dica,#assist-btn{display:none!important}'; document.head.appendChild(e); }); });
  await semear(ctx, Object.assign({ ch_config: Object.assign({ motorVoz: 'nativo', carregarGithub: false }, cfg || {}), ch_historias: [HISTORIA], ch_assist: { tour: true, vistas: {} } },
    opc && opc.idioma ? { 'dgo:global:idioma': JSON.stringify(opc.idioma) } : {}));
  const page = await ctx.newPage();
  const erros = []; vigiar(page, erros);
  await page.goto(base + '/index.html');
  await page.waitForSelector('#tela-inicio', { state: 'attached' });
  await page.waitForTimeout(700);
  return { ctx, page, erros };
}
const estado = (page) => page.evaluate(() => {
  const a = window.__mus;
  return a ? { arq: (a.getAttribute('src') || '').replace(/^.*\//, ''), parada: a.paused, vol: window.__ganho ? Math.round(window.__ganho.gain.value * 1000) / 1000 : null, tempo: a.currentTime } : null;
});
const esperar = async (page, fn, ms) => { const t0 = Date.now(); let e; while (Date.now() - t0 < (ms || 8000)) { e = await estado(page); if (fn(e)) return e; await page.waitForTimeout(150); } return e; };
const perto = (v, alvo) => v !== null && Math.abs(v - alvo) < 0.02;
// toca num botão como a pessoa; false = o botão não existe ou não aparece
const tocarEm = async (page, sel) => { const b = await page.$(sel); if (!b || !(await b.isVisible())) return false; await b.click(); return true; };

(async () => {
  const { base, browser, fechar } = await iniciar();
  try {
    console.log('1. Abertura e escolher a história');
    let { ctx, page, erros } = await abrir(browser, base);
    conf(await estado(page) === null, 'antes de tocar na tela: nenhuma música (o navegador não deixaria)');
    await page.mouse.click(200, 300);
    let e = await esperar(page, (x) => x && !x.parada && x.tempo > 0.3 && perto(x.vol, 0.48));
    conf(e && e.arq === 'happy-whistling-ukulele.mp3' && !e.parada, 'primeiro toque: começa a da abertura (Happy Whistling Ukulele), animada');
    conf(e && perto(e.vol, 0.48), 'volume da abertura: 60% × 0,8 = 0,48 (' + (e && e.vol) + ')');
    conf(e && e.tempo > 0.3, 'o MP3 toca de verdade no navegador (' + (e && e.tempo.toFixed(1)) + ' s)');
    await page.click('nav.tabs button[data-tela=acervo]'); await page.waitForTimeout(400);
    conf((await estado(page)).arq === 'happy-whistling-ukulele.mp3', 'trocar de aba no meio da abertura não corta a abertura');
    await page.evaluate(() => window.__mus.dispatchEvent(new Event('ended')));
    e = await esperar(page, (x) => x.arq === 'spring-chicken.mp3' && perto(x.vol, 0.27));
    conf(e.arq === 'spring-chicken.mp3' && perto(e.vol, 0.27), 'acabou a abertura: entra a de escolher a história, mais leve (0,27)');
    await page.evaluate(() => window.__mus.dispatchEvent(new Event('ended')));
    e = await esperar(page, (x) => x.arq === 'my-giant-bunny-friend.mp3');
    conf(e.arq === 'my-giant-bunny-friend.mp3', 'acabou uma: emenda a próxima da lista');

    console.log('2. História: baixinha, mais baixa com a voz, e some no fim');
    await page.click('#lista-acervo .hist[data-id=teste_1]');
    e = await esperar(page, (x) => x.arq === 'kalimba-relaxation-music.mp3' && perto(x.vol, 0.132));
    conf(e.arq === 'kalimba-relaxation-music.mp3' && perto(e.vol, 0.132), 'abriu a história: troca para a calminha (Kalimba), baixinha (0,132)');
    // a voz de mentira demora um pouco em cada frase, para dar tempo de ver o volume com a voz lendo
    await page.evaluate(() => { window.speechSynthesis.speak = (u) => { window.__falas.push(u.text); setTimeout(() => { try { u.onend && u.onend({}); } catch (x) {} }, 900); }; });
    await page.click('#btn-play');
    e = await esperar(page, (x) => perto(x.vol, 0.072), 4000);
    conf(perto(e.vol, 0.072), 'com a voz lendo: mais baixa ainda (0,072)');
    await page.waitForFunction(() => /fim da história/.test((document.querySelector('#leitor-status') || {}).textContent || ''), null, { timeout: 20000 });
    e = await esperar(page, (x) => x.parada, 12000);
    conf(e.parada && e.vol < 0.01, 'fim da história: a música some devagar e para (hora de dormir)');
    await page.click('#btn-fechar-leitor'); await page.waitForTimeout(800);
    conf((await estado(page)).parada, 'fechar a história depois do fim não acorda a música alegre');
    await page.click('nav.tabs button[data-tela=inicio]');
    e = await esperar(page, (x) => !x.parada && x.arq === 'my-giant-bunny-friend.mp3');
    conf(!e.parada && e.arq === 'my-giant-bunny-friend.mp3', 'trocar de aba depois: volta a de escolher a história (a mesma de antes)');

    console.log('3. Outro som do app, sair do app');
    await page.evaluate(() => { const a = new Audio('amostra-voz-premium.wav'); window.__outro = a; a.play().catch(() => {}); });
    e = await esperar(page, (x) => x.vol < 0.01, 4000);
    conf(e.vol < 0.01, 'outro som do app tocando fora da história (amostra da voz): a música abaixa');
    await page.evaluate(() => window.__outro.pause());
    e = await esperar(page, (x) => perto(x.vol, 0.27), 6000);
    conf(perto(e.vol, 0.27), 'o outro som parou: a música volta');
    await page.evaluate(() => { window.__oculto = true; document.dispatchEvent(new Event('visibilitychange')); });
    e = await esperar(page, (x) => x.parada, 3000);
    conf(e.parada, 'saiu do app (fora da história): a música para');
    await page.evaluate(() => { window.__oculto = false; document.dispatchEvent(new Event('visibilitychange')); });
    e = await esperar(page, (x) => !x.parada, 3000);
    conf(!e.parada, 'voltou ao app: a música volta');

    console.log('4. Trocar, escolher, volume, desligar');
    await page.click('nav.tabs button[data-tela=config]'); await page.waitForTimeout(300);
    conf(/Tocando: My Giant Bunny Friend — Bryan Teoh \(domínio público\)/.test(await page.textContent('#mu-tocando')), 'Configurações mostram o que está tocando, o autor e a licença');
    await page.click('#btn-musica-trocar');
    e = await esperar(page, (x) => x.arq === 'inventing-flight.mp3');
    conf(e.arq === 'inventing-flight.mp3', '⏭️ Trocar a música: vai para a próxima');
    await page.selectOption('#mu-sel-navegar', '4');
    e = await esperar(page, (x) => x.arq === 'city-sunshine.mp3');
    conf(e.arq === 'city-sunshine.mp3', 'escolher na lista "Enquanto escolhe a história": toca a escolhida');
    await page.selectOption('#mu-sel-historia', '1');
    await tocarEm(page, '#modo-musica button[data-modo=manual]');   // desde a 1.32.2 o controle deslizante é do Manual
    await page.fill('#rng-musica', '100'); await page.dispatchEvent('#rng-musica', 'change');
    e = await esperar(page, (x) => perto(x.vol, 0.45), 4000);
    conf(perto(e.vol, 0.45), 'volume da música a 100%: 0,45 enquanto escolhe');
    const c = await page.evaluate(() => JSON.parse(localStorage.getItem('ch_config')));
    conf(c.musicaNavegar === 4 && c.musicaHistoria === 1 && c.volMusica === 100, 'as escolhas e o volume ficam guardados');
    await page.click('#tg-musica');
    e = await esperar(page, (x) => x.parada, 3000);
    conf(e.parada && /desligada/.test(await page.textContent('#mu-tocando')), 'desligar nas Configurações: para');
    await page.click('#btn-perfil-topo'); await page.waitForTimeout(300);
    await page.click('[data-mp=musica]');
    e = await esperar(page, (x) => !x.parada, 3000);
    conf(!e.parada, 'ligar pelo menu 👤 (Música de fundo): volta');
    await page.keyboard.press('Escape').catch(() => {});
    await page.click('nav.tabs button[data-tela=acervo]'); await page.waitForTimeout(300);
    await page.click('#lista-acervo .hist[data-id=teste_1]');
    e = await esperar(page, (x) => x.arq === 'lovely-piano-song.mp3');
    conf(e.arq === 'lovely-piano-song.mp3', 'na história toca a calminha escolhida (Lovely Piano Song)');
    await page.click('#btn-musica-leitor');
    e = await esperar(page, (x) => x.parada, 3000);
    conf(e.parada && (await page.textContent('#btn-musica-leitor')) === '🔇', 'botão 🎶 na história: desliga (vira 🔇)');
    conf(erros.length === 0, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
    await ctx.close();

    console.log('5. Desligada fica desligada; economia de dados não começa sozinha');
    ({ ctx, page, erros } = await abrir(browser, base, { musica: false }));
    await page.mouse.click(200, 300); await page.waitForTimeout(1200);
    e = await estado(page);
    conf(e === null || e.parada, 'música desligada: tocar na tela não começa');
    await ctx.close();
    {
      const { ctx: c2 } = await contexto(browser, base);
      await c2.addInitScript(() => { Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true }); });
      await c2.addInitScript(espiar);
      await semear(c2, { ch_config: { motorVoz: 'nativo', carregarGithub: false }, ch_historias: [HISTORIA], ch_assist: { tour: true, vistas: {} } });
      const p2 = await c2.newPage(); await p2.goto(base + '/index.html'); await p2.waitForTimeout(800);
      await p2.mouse.click(200, 300); await p2.waitForTimeout(1200);
      conf(await estado(p2) === null, 'economia de dados ligada: não começa sozinha');
      await p2.click('nav.tabs button[data-tela=config]'); await p2.click('#btn-musica-trocar');
      e = await esperar(p2, (x) => x && !x.parada, 4000);
      conf(e && !e.parada, '…mas toca quando a pessoa pede (⏭️ Trocar a música)');
      await c2.close();
    }

    console.log('6. Service worker guarda as músicas para tocar sem internet');
    {
      const c3 = await browser.newContext({ serviceWorkers: 'allow' });
      await c3.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
      const p3 = await c3.newPage();
      await p3.goto(base + '/index.html');
      await p3.evaluate(() => navigator.serviceWorker.ready);
      const lerCache = () => p3.evaluate(() => caches.open('dgo-contador-musicas-v1').then((c) => c.keys()).then((k) => k.map((r) => r.url.replace(/^.*\//, '')).sort()));
      let guardadas = [];
      for (let i = 0; i < 60 && guardadas.length < 3; i++) { await p3.waitForTimeout(500); guardadas = await lerCache(); }
      conf(['happy-whistling-ukulele.mp3', 'kalimba-relaxation-music.mp3', 'spring-chicken.mp3'].every((a) => guardadas.includes(a)), 'ao instalar, guarda a primeira de cada momento (' + guardadas.join(', ') + ')');
      const outras = await p3.evaluate(() => caches.keys());
      conf(outras.some((k) => /^dgo-contador-de-historias-v/.test(k)) && outras.includes('dgo-contador-musicas-v1'), 'as músicas ficam num cache próprio (não somem a cada versão)');
      await c3.setOffline(true);
      const tocou = await p3.evaluate(() => new Promise((ok) => { const a = new Audio('musicas/spring-chicken.mp3'); a.muted = true; a.play().then(() => setTimeout(() => ok(a.currentTime > 0.2), 1200)).catch(() => ok(false)); }));
      conf(tocou, 'sem internet: a música guardada toca');
      await c3.close();
    }

    console.log('7. Celular de 360 px: botão 🎶 no topo e volume da música na história (1.32.1)');
    {
      ({ ctx, page, erros } = await abrir(browser, base, null, { largura: 360, altura: 740 }));
      // quem não existe, não aparece ou passa da borda da tela
      const fora = (sels) => page.evaluate((ss) => ss.map((s) => { const el = document.querySelector(s); if (!el) return s + ' (não existe)';
        const r = el.getBoundingClientRect(); return (r.width > 0 && r.height > 0 && r.left >= 0 && r.right <= window.innerWidth + 0.5) ? '' : s + ' (' + Math.round(r.left) + ' a ' + Math.round(r.right) + ')'; }).filter(Boolean)
        .concat(document.documentElement.scrollWidth > window.innerWidth + 1 ? ['a página rola para o lado'] : []), sels);
      const botao = (sel) => page.evaluate((s) => { const b = document.querySelector(s); return b ? { txt: b.textContent, ligado: b.getAttribute('aria-pressed'), nome: b.getAttribute('aria-label'), dica: b.title } : {}; }, sel);
      const mexer = async (sel, valor) => { if (!(await page.$(sel))) return false; await page.fill(sel, String(valor)); await page.dispatchEvent(sel, 'change'); return true; };
      const TOPO = ['#btn-menu', '#btn-musica-topo', '#btn-busca-topo', '#btn-inbox-topo', '#btn-perfil-topo'];
      let b = await botao('#btn-musica-topo');
      conf(b.txt === '🎶' && b.ligado === 'true' && b.nome === 'Desligar a música de fundo' && b.dica === 'Música de fundo', 'no topo há um botão 🎶 da música de fundo, com nome e dica (' + JSON.stringify(b) + ')');
      let f = await fora(TOPO);
      conf(f.length === 0, 'em 360 px, o 🎶 e os outros botões do topo cabem na tela' + (f.length ? ' — fora: ' + f.join(', ') : ''));
      await page.evaluate(() => { document.querySelector('#btn-mic-topo').classList.remove('oculto'); const c = document.querySelector('#btn-cofre'); c.hidden = false; c.textContent = '🔒'; });
      f = await fora(TOPO.concat(['#btn-mic-topo', '#btn-cofre']));
      conf(f.length === 0, 'com o 🎤 e o cofre à mostra (o topo mais cheio), nenhum botão sai da tela' + (f.length ? ' — fora: ' + f.join(', ') : ''));
      await page.evaluate(() => { document.querySelector('#btn-mic-topo').classList.add('oculto'); document.querySelector('#btn-cofre').hidden = true; });
      await page.keyboard.press('Shift');   // o primeiro toque (ou tecla) começa a música
      let e = await esperar(page, (x) => x && !x.parada && x.tempo > 0.3);
      conf(e && !e.parada, 'a música começa');
      const temTopo = !!(await page.$('#btn-musica-topo'));
      if (temTopo) await page.click('#btn-musica-topo');
      e = await esperar(page, (x) => x && x.parada, 3000);
      b = await botao('#btn-musica-topo');
      let c = await page.evaluate(() => JSON.parse(localStorage.getItem('ch_config')));
      conf(temTopo && e && e.parada && c.musica === false, 'um toque no 🎶 do topo desliga a música (e fica guardado)');
      conf(b.txt === '🔇' && b.ligado === 'false' && b.nome === 'Ligar a música de fundo', 'o botão vira 🔇 e passa a dizer "Ligar a música de fundo" (' + JSON.stringify(b) + ')');
      conf(temTopo && (await botao('#btn-musica-leitor')).txt === '🔇', 'o botão 🎶 da história acompanha (🔇)');
      if (temTopo) await page.click('#btn-musica-topo');
      e = await esperar(page, (x) => x && !x.parada, 3000);
      b = await botao('#btn-musica-topo');
      conf(temTopo && e && !e.parada && b.txt === '🎶' && b.ligado === 'true' && (await botao('#btn-musica-leitor')).txt === '🎶', 'outro toque liga de novo (🎶 no topo e na história)');

      await page.click('nav.tabs button[data-tela=acervo]');
      await page.click('#lista-acervo .hist[data-id=teste_1]');
      e = await esperar(page, (x) => x && perto(x.vol, 0.132));
      const LEITOR = ['#btn-fechar-leitor', '#btn-inicio-leitor', '#btn-musica-leitor', '#btn-fav', '#btn-menu-hist'];
      await tocarEm(page, '#modo-musica-leitor button[data-modo=manual]');   // desde a 1.32.2 o controle deslizante é do Manual
      f = await fora(LEITOR.concat(['#rng-musica-leitor']));
      const linha = await page.evaluate((ss) => new Set(ss.map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top))).size, LEITOR);
      conf(f.length === 0 && linha === 1, 'na história, em 360 px, o controle de volume da música cabe e os botões do topo continuam na mesma linha' + (f.length ? ' — fora: ' + f.join(', ') : ''));
      const mexeu = await mexer('#rng-musica-leitor', 30);
      e = await esperar(page, (x) => x && perto(x.vol, 0.066), 4000);
      c = await page.evaluate(() => JSON.parse(localStorage.getItem('ch_config')));
      conf(mexeu && perto(e.vol, 0.066) && c.volMusica === 30, 'baixar o controle da história para 30: a música baixa na hora (0,066) e o volume fica guardado (' + (e && e.vol) + ', ' + c.volMusica + ')');
      let t = await page.evaluate(() => ({ cfg: document.querySelector('#rng-musica').value, cfgTxt: document.querySelector('#lbl-musica').textContent, aqui: (document.querySelector('#lbl-musica-leitor') || {}).textContent }));
      conf(mexeu && t.cfg === '30' && t.cfgTxt === '30' && t.aqui === '30', 'o controle de Configurações acompanha (' + JSON.stringify(t) + ')');
      await page.click('#btn-musica-leitor');
      conf(mexeu && await page.evaluate(() => document.querySelector('#rng-musica-leitor').offsetParent === null), 'música desligada: o controle de volume some da história');
      await page.click('#btn-musica-leitor');
      conf(mexeu && await page.evaluate(() => document.querySelector('#rng-musica-leitor').offsetParent !== null), 'música ligada de novo: o controle volta');
      await page.click('#btn-fechar-leitor');
      await page.click('nav.tabs button[data-tela=config]'); await page.waitForTimeout(300);
      await mexer('#rng-musica', 80);
      t = await page.evaluate(() => ({ leitor: (document.querySelector('#rng-musica-leitor') || {}).value, txt: (document.querySelector('#lbl-musica-leitor') || {}).textContent }));
      conf(t.leitor === '80' && t.txt === '80', 'mexer em Configurações também muda o controle da história (' + JSON.stringify(t) + ')');
      conf(erros.length === 0, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
      await ctx.close();
    }

    console.log('8. Volume da música: Automático, Manual e Desligada, nas Configurações e na história comum (1.32.2)');
    {
      ({ ctx, page, erros } = await abrir(browser, base, null, { largura: 360, altura: 740 }));
      const fora = (sels) => page.evaluate((ss) => ss.map((s) => { const el = document.querySelector(s); if (!el) return s + ' (não existe)';
        const r = el.getBoundingClientRect(); return (r.width > 0 && r.height > 0 && r.left >= 0 && r.right <= window.innerWidth + 0.5) ? '' : s + ' (' + Math.round(r.left) + ' a ' + Math.round(r.right) + ')'; }).filter(Boolean)
        .concat(document.documentElement.scrollWidth > window.innerWidth + 1 ? ['a página rola para o lado'] : []), sels);
      // o que a pessoa vê: `grupo` são os três botões, `rng` o controle deslizante, `caixa` onde está o texto
      const tela = (grupo, rng, caixa) => page.evaluate(([g, r, c]) => { const el = document.querySelector(r), cx = document.querySelector(g) && document.querySelector(g).closest(c);
        return { on: Array.from(document.querySelectorAll(g + ' button.on')).map((b) => b.dataset.modo).join(','), botoes: Array.from(document.querySelectorAll(g + ' button')).map((b) => b.textContent.trim()).join('|'),
          rng: !!el && el.offsetParent !== null, txt: cx ? cx.innerText : '', cabe: !!cx && cx.scrollWidth <= cx.clientWidth + 1,
          nota: document.querySelector('#btn-musica-leitor').textContent, topo: (document.querySelector('#btn-musica-topo') || {}).textContent,
          tg: document.querySelector('#tg-musica').classList.contains('on'), cfg: JSON.parse(localStorage.getItem('ch_config')) }; }, [grupo, rng, caixa]);
      const CFG = ['#modo-musica', '#rng-musica', '.card'], HIST = ['#modo-musica-leitor', '#rng-musica-leitor', '#vol-musica-leitor'];
      const modos = (g) => ['auto', 'manual', 'desligada'].map((m) => g + ' button[data-modo=' + m + ']');

      await page.click('nav.tabs button[data-tela=config]'); await page.waitForTimeout(300);
      let t = await tela(...CFG);
      conf(t.on === 'auto' && t.botoes === 'Automático|Manual|Desligada', 'nas Configurações há três posições, Automático, Manual e Desligada, e o padrão é Automático (' + t.botoes + '; ligada: ' + t.on + ')');
      conf(!t.rng && /Volume da música: automático/.test(t.txt), 'no Automático o controle deslizante não aparece e o texto diz "Volume da música: automático"');
      let f = await fora(modos('#modo-musica'));
      conf(f.length === 0 && t.cabe, 'em 360 px as três posições cabem nas Configurações' + (f.length ? ' — fora: ' + f.join(', ') : ''));

      await page.click('nav.tabs button[data-tela=acervo]');
      await page.click('#lista-acervo .hist[data-id=teste_1]');
      let e = await esperar(page, (x) => x && perto(x.vol, 0.132));
      t = await tela(...HIST);
      conf(t.on === 'auto' && !t.rng && /Volume da música: automático/.test(t.txt), 'na história comum o padrão também é Automático, sem controle deslizante, com o texto "Volume da música: automático" (' + JSON.stringify({ on: t.on, rng: t.rng }) + ')');
      const LEITOR = ['#btn-fechar-leitor', '#btn-inicio-leitor', '#btn-musica-leitor', '#btn-fav', '#btn-menu-hist'];
      const linha = () => page.evaluate((ss) => new Set(ss.map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top))).size, LEITOR);
      f = await fora(LEITOR.concat(modos('#modo-musica-leitor')));
      conf(f.length === 0 && t.cabe && (await linha()) === 1, 'em 360 px tudo aparece na história, nada passa da borda e os botões do alto continuam na mesma linha' + (f.length ? ' — fora: ' + f.join(', ') : ''));

      // a voz de mentira demora em cada frase, para dar tempo de trocar de posição com a voz lendo
      await page.evaluate(() => { window.speechSynthesis.speak = (u) => { window.__falas.push(u.text); setTimeout(() => { try { u.onend && u.onend({}); } catch (x) {} }, 3500); }; });
      const lendo = () => page.evaluate(() => document.querySelector('#btn-play').textContent === '⏸');
      await page.click('#btn-play');
      e = await esperar(page, (x) => perto(x.vol, 0.072), 4000);
      conf(perto(e.vol, 0.072), 'Automático, com a voz lendo: a música abaixa, como sempre (0,072)');
      const trocou = await tocarEm(page, '#modo-musica-leitor button[data-modo=manual]');
      e = await esperar(page, (x) => perto(x.vol, 0.132), 3000);
      conf(trocou && perto(e.vol, 0.132) && await lendo(), 'Manual, com a voz lendo: a música NÃO abaixa, fica no volume do controle (' + (e && e.vol) + ')');
      t = await tela(...HIST);
      f = await fora(LEITOR.concat(modos('#modo-musica-leitor'), ['#rng-musica-leitor']));
      conf(trocou && t.on === 'manual' && t.rng && t.cfg.modoMusica === 'manual' && f.length === 0 && t.cabe && (await linha()) === 1, 'Manual: o controle deslizante aparece, cabe em 360 px, e a escolha fica guardada' + (f.length ? ' — fora: ' + f.join(', ') : ''));
      conf((await tela(...CFG)).on === 'manual', 'as Configurações acompanham (Manual)');

      const desligou = await tocarEm(page, '#modo-musica-leitor button[data-modo=desligada]');
      e = await esperar(page, (x) => x.parada, 3000);
      t = await tela(...HIST);
      conf(desligou && e.parada && t.on === 'desligada' && t.nota === '🔇' && t.topo === '🔇' && t.cfg.musica === false, 'Desligada: a música para, o botão 🎶 vira 🔇 (na história e no topo) e fica guardado');
      conf(desligou && !t.rng && !/automático/.test(t.txt) && !t.tg && (await tela(...CFG)).on === 'desligada', 'desligada: sem controle deslizante nem texto do automático; nas Configurações, o interruptor e as três posições acompanham');
      const voltou = await tocarEm(page, '#modo-musica-leitor button[data-modo=auto]');
      e = await esperar(page, (x) => !x.parada, 3000);
      t = await tela(...HIST);
      conf(voltou && !e.parada && t.on === 'auto' && t.nota === '🎶' && t.tg && t.cfg.musica === true && t.cfg.modoMusica === 'auto', 'tocar em Automático com a música desligada: liga de novo, no Automático');
      conf(erros.length === 0, 'sem erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
      await ctx.close();

      ({ ctx, page, erros } = await abrir(browser, base, null, { largura: 360, altura: 740, idioma: 'en' }));
      await page.click('nav.tabs button[data-tela=config]'); await page.waitForTimeout(300);
      t = await tela(...CFG);
      conf(t.botoes === 'Automatic|Manual|Off' && /Music volume: automatic/.test(t.txt), 'em inglês: Automatic, Manual, Off e "Music volume: automatic" (' + t.botoes + ')');
      f = await fora(modos('#modo-musica'));
      conf(f.length === 0 && t.cabe, 'em inglês também cabe em 360 px' + (f.length ? ' — fora: ' + f.join(', ') : ''));
      await ctx.close();
    }
  } finally { await fechar(); }
  console.log(falhas ? '\n' + falhas + ' falha(s).' : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
