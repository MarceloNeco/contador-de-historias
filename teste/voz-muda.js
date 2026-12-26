/* Teste da voz do aparelho que não responde (v1.32.3). Caso real de 25/Dez/2026: num tablet Android a voz do
   aparelho não saía e o app ficava uns 9 segundos parado em cada frase, mostrando "lendo…", sem avisar nada.
   Agora: se a voz não der sinal de vida em 6 segundos, a leitura para e o app explica o que fazer.
   Tudo local (internet de mentira, voz do aparelho de mentira). Uso: node teste/voz-muda.js */
const { contexto, semear, vozDeMentira, vigiar, iniciar } = require('./comum');

const HISTORIA = { id: 'teste_1', titulo: 'Historia de teste', idade: '6-9', tema: 'lua', personagens: '', serie: '', ordem: 0,
  criadaEm: '2026-10-01T10:00:00.000Z', texto: 'Era uma vez uma estrela pequena. Ela brilhava devagar. A noite ficou calma.' };
let falhas = 0;
const conf = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) falhas++; };

async function abrir(browser, base, idioma) {
  const { ctx } = await contexto(browser, base);
  await vozDeMentira(ctx);
  await ctx.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const e = document.createElement('style'); e.textContent = '#assist-balao,#assist-dica,#assist-btn{display:none!important}'; document.head.appendChild(e); }); });
  await semear(ctx, Object.assign({ ch_config: { motorVoz: 'nativo', carregarGithub: false, musica: false }, ch_historias: [HISTORIA], ch_assist: { tour: true, vistas: {} } },
    idioma ? { 'dgo:global:idioma': JSON.stringify(idioma) } : {}));
  const page = await ctx.newPage();
  const erros = []; vigiar(page, erros);
  await page.goto(base + '/index.html');
  await page.waitForSelector('#tela-inicio', { state: 'attached' });
  await page.waitForTimeout(700);
  await page.click('nav.tabs button[data-tela=acervo]'); await page.waitForTimeout(300);
  await page.click('#lista-acervo .hist[data-id=teste_1]'); await page.waitForTimeout(500);
  return { ctx, page, erros };
}
const modal = (page) => page.evaluate(() => { const m = document.querySelector('#voz-muda'); return m ? (m.closest('.modal, #modal, body').innerText || '') : ''; });
const status = (page) => page.evaluate(() => (document.querySelector('#leitor-status') || {}).textContent || '');

(async () => {
  const { base, browser, fechar } = await iniciar();
  try {
    console.log('1. A voz do aparelho não dá sinal de vida (nenhum evento)');
    let { ctx, page, erros } = await abrir(browser, base);
    await page.evaluate(() => { window.speechSynthesis.speak = (u) => { window.__falas.push(u.text); }; });   // muda: não começa, não termina
    await page.click('#btn-play');
    await page.waitForTimeout(3000);
    conf(!(await modal(page)) && /lendo/.test(await status(page)), 'nos primeiros 3 s ainda espera a voz (aparelho lento não leva bronca)');
    await page.waitForSelector('#voz-muda', { timeout: 6000 }).catch(() => {});
    let t = await modal(page);
    conf(/voz deste aparelho não respondeu/i.test(t), 'em até 6 s e pouco: avisa que a voz deste aparelho não respondeu');
    conf(/Testar a voz/.test(t) && /Tentar de novo/.test(t), 'o aviso traz "Tentar de novo" e "Testar a voz"');
    conf((await page.evaluate(() => window.__falas.length)) === 1, 'a leitura parou na primeira frase (não seguiu muda pela história)');
    conf(!/lendo/.test(await status(page)), 'a tela não diz mais "lendo…" (' + (await status(page)) + ')');
    // a voz volta a funcionar; "Tentar de novo" retoma do mesmo lugar
    await page.evaluate(() => { window.speechSynthesis.speak = (u) => { window.__falas.push(u.text); setTimeout(() => { u.onstart && u.onstart({}); }, 30); setTimeout(() => { u.onend && u.onend({}); }, 200); }; });
    await page.click('#vm-de-novo');
    await page.waitForFunction(() => /fim da história/.test((document.querySelector('#leitor-status') || {}).textContent || ''), null, { timeout: 15000 }).catch(() => {});
    const falas = await page.evaluate(() => window.__falas);
    conf(/fim da história/.test(await status(page)) && falas[1] === falas[0], 'tentar de novo: recomeça na mesma frase e vai até o fim');
    conf(erros.length === 0, 'sem erros na página' + (erros.length ? ' — ' + erros.join(' | ') : ''));
    await ctx.close();

    console.log('2. Voz que funciona não leva aviso');
    ({ ctx, page, erros } = await abrir(browser, base));
    // começa logo e demora 7 s numa frase comprida: passou dos 6 s, mas a voz deu sinal de vida
    await page.evaluate(() => { window.speechSynthesis.speak = (u) => { window.__falas.push(u.text); setTimeout(() => { u.onstart && u.onstart({}); }, 400); setTimeout(() => { u.onend && u.onend({}); }, window.__falas.length === 1 ? 7000 : 100); }; });
    await page.click('#btn-play');
    await page.waitForFunction(() => /fim da história/.test((document.querySelector('#leitor-status') || {}).textContent || ''), null, { timeout: 20000 }).catch(() => {});
    conf(/fim da história/.test(await status(page)) && !(await modal(page)), 'frase de 7 s com a voz falando: lê até o fim, sem aviso');
    await ctx.close();

    ({ ctx, page, erros } = await abrir(browser, base));
    // navegador que só avisa o fim (sem "começou"): terminou antes dos 6 s, está falando
    await page.evaluate(() => { window.speechSynthesis.speak = (u) => { window.__falas.push(u.text); setTimeout(() => { u.onend && u.onend({}); }, 900); }; });
    await page.click('#btn-play');
    await page.waitForFunction(() => /fim da história/.test((document.querySelector('#leitor-status') || {}).textContent || ''), null, { timeout: 20000 }).catch(() => {});
    conf(/fim da história/.test(await status(page)) && !(await modal(page)), 'navegador que só avisa o fim da frase: lê até o fim, sem aviso');
    await ctx.close();

    console.log('3. Em inglês');
    ({ ctx, page, erros } = await abrir(browser, base, 'en'));
    await page.evaluate(() => { window.speechSynthesis.speak = (u) => { window.__falas.push(u.text); }; });
    await page.click('#btn-play');
    await page.waitForSelector('#voz-muda', { timeout: 9000 }).catch(() => {});
    t = await modal(page);
    conf(/voice on this device did not respond/i.test(t) && /Try again/.test(t) && /Test the voice/.test(t), 'aviso em inglês');
    await ctx.close();
  } finally { await fechar(); }
  console.log(falhas ? '\n' + falhas + ' falha(s).' : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
