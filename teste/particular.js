/* Teste das histórias particulares da conta (v1.32.0, ficha docs/specs/livro-particular.md).
   Tudo local e de mentira: o "depósito" é respondido aqui, com os tons de teste/faixas-exemplo/. Uso: node teste/particular.js */
const fs = require('fs'), path = require('path');
const { contexto, semear, vozDeMentira, vigiar, iniciar, RAIZ } = require('./comum');

const SB = 'https://qvdvkqydhnadhewcidia.supabase.co', BALDE = 'contador-particular';
const CONTA = '11111111-2222-4333-8444-555555555555', OUTRA = '99999999-2222-4333-8444-555555555555';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const VENCE = Math.floor(Date.now() / 1000) + 3600;
const tokenDe = (id) => 'aaa.' + b64({ sub: id, email: 'teste@exemplo.com', exp: VENCE }) + '.zzz';
const sessaoDe = (id) => ({ access_token: tokenDe(id), refresh_token: 'renova-de-mentira', expira: Date.now() + 3600e3, em: Date.now(), email: 'teste@exemplo.com', nome: 'Teste', desde: Date.now() });
const SERIE = 'Livro de teste';
const ACERVO = { historias: [
  { id: 'part_cap1', titulo: 'Capítulo 1 — O sino', texto: 'Era uma vez um sino que só tocava de noite. Quem tocou o sino? E, bem devagar, todos dormiram.', idade: '6-9', tema: 'noite', serie: SERIE, ordem: 1, criadaEm: '2026-12-01T10:00:00.000Z', pasta: 'cap01/' },
  { id: 'part_cap2', titulo: 'Capítulo 2 — A lua', texto: 'A lua apareceu. E todos dormiram de novo.', idade: '6-9', tema: 'noite', serie: SERIE, ordem: 2, criadaEm: '2026-12-01T10:00:01.000Z', pasta: 'cap02/' } ] };
let falhas = 0;
const conf = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) falhas++; };

function espiar() {
  window.__el = {};
  const pl = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { const n = (this.getAttribute('src') || '').split('?')[0].replace(/^.*\//, ''); window.__el[n] = this; return pl.call(this); };
}
async function abrir(browser, base, opc) {
  opc = opc || {};
  const { ctx } = await contexto(browser, base);
  await vozDeMentira(ctx); await ctx.addInitScript(espiar);
  const ped = [];
  const cab = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  // o depósito de mentira: só entrega com a credencial da conta dona da pasta
  await ctx.route(SB + '/storage/v1/**', (route) => {
    const r = route.request(), u = r.url().replace(SB + '/storage/v1/', ''), aut = r.headers()['authorization'] || '';
    if (r.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cab });
    ped.push({ m: r.method(), u, aut });
    const dono = aut === 'Bearer ' + tokenDe(CONTA);
    let m;
    if ((m = /^object\/authenticated\/contador-particular\/([^/]+)\/(.+)$/.exec(u))) {
      if (!dono || m[1] !== CONTA || opc.semPasta) return route.fulfill({ status: 400, headers: cab, contentType: 'application/json', body: '{"error":"not_found"}' });
      if (m[2] === 'acervo.json') return route.fulfill({ status: 200, headers: cab, contentType: 'application/json', body: JSON.stringify(ACERVO) });
      if (/partitura\.json$/.test(m[2])) {
        if (opc.partituraQuebrada) return route.fulfill({ status: 500, headers: cab, body: 'erro' });
        const j = JSON.parse(fs.readFileSync(path.join(RAIZ, 'teste/faixas-exemplo/partitura.json'), 'utf8'));
        j.id = /cap02/.test(m[2]) ? 'part_cap2' : 'part_cap1'; j.faixas.musica = { arquivo: 'musica.mp3', t: 0, fim: j.duracao, repete: false };
        return route.fulfill({ status: 200, headers: cab, contentType: 'application/json', body: JSON.stringify(j) });
      }
    }
    if (/^object\/sign\/contador-particular$/.test(u) && r.method() === 'POST') {
      if (!dono) return route.fulfill({ status: 400, headers: cab, body: '{}' });
      const paths = (JSON.parse(r.postData() || '{}').paths) || [];
      return route.fulfill({ status: 200, headers: cab, contentType: 'application/json', body: JSON.stringify(paths.map((p) => ({ error: null, path: p, signedURL: '/object/sign/' + BALDE + '/' + p + '?token=assinado-de-mentira' }))) });
    }
    if ((m = /^object\/sign\/contador-particular\/[^/]+\/[^/]+\/([\w.]+)\?token=assinado-de-mentira$/.exec(u))) {
      const arq = path.join(RAIZ, 'teste/faixas-exemplo', m[1] === 'musica.mp3' ? 'efeitos.mp3' : m[1]);
      if (!fs.existsSync(arq)) return route.fulfill({ status: 404, headers: cab, body: 'nao' });
      return route.fulfill({ status: 200, headers: Object.assign({ 'accept-ranges': 'bytes' }, cab), contentType: /\.mp3$/.test(arq) ? 'audio/mpeg' : 'image/jpeg', body: fs.readFileSync(arq) });
    }
    route.fulfill({ status: 404, headers: cab, body: 'nao' });
  });
  const dados = { ch_config: { motorVoz: 'nativo', carregarGithub: false, saudarAntes: false }, ch_historias: [] };
  if (opc.conta) dados['solverone.sessao.v1'] = sessaoDe(opc.conta);
  await semear(ctx, dados);
  const page = await ctx.newPage(); const erros = []; vigiar(page, erros);
  await page.goto(base + '/index.html');
  await page.waitForSelector('#tela-inicio', { state: 'attached' });
  await page.waitForTimeout(1500);
  return { ctx, page, erros, ped };
}
const noAcervo = async (page) => { await page.evaluate(() => { const l = document.querySelector('#leitor.on #btn-fechar-leitor'); if (l) l.click(); }); await page.waitForTimeout(300); await page.click('nav.tabs button[data-tela=acervo]'); await page.waitForTimeout(400);
  return page.evaluate((s) => { const c = Array.from(document.querySelectorAll('#lista-acervo .hist.serie')).find((e) => e.dataset.serie === s);
    return { serie: !!c, selo: !!c && /Só você/.test(c.textContent), caps: c ? c.querySelector('.cap').dataset.n : null, soltas: document.querySelectorAll('#lista-acervo .hist[data-id^=part_]').length }; }, SERIE); };

(async () => {
  const { base, browser, fechar } = await iniciar();
  try {
    console.log('Histórias particulares da conta');
    let { ctx, page, erros, ped } = await abrir(browser, base, { conta: CONTA });
    let a = await noAcervo(page);
    conf(a.serie && a.caps === '2', 'CA-P1 logado na conta dona: a série particular aparece com 2 capítulos (' + JSON.stringify(a) + ')');
    conf(a.selo, 'CA-P1 e mostra o selo "Só você"');
    const lista = ped.find((p) => /acervo\.json$/.test(p.u));
    conf(!!lista && lista.aut === 'Bearer ' + tokenDe(CONTA) && lista.u === 'object/authenticated/' + BALDE + '/' + CONTA + '/acervo.json', 'CA-P7 a lista é pedida com a credencial e só na pasta da própria conta (' + (lista ? lista.u + ' | ' + lista.aut.slice(0, 40) : 'nenhum pedido') + ')');
    // abre o capítulo 1 e ouve
    await page.evaluate((s) => { const c = Array.from(document.querySelectorAll('#lista-acervo .hist.serie')).find((e) => e.dataset.serie === s); if (c) c.click(); }, SERIE);
    await page.waitForTimeout(600);
    await page.evaluate(() => { const e = document.querySelector('#modal .cap-item[data-id=part_cap1]'); if (e) e.click(); });
    await page.waitForTimeout(1500);
    const tela = await page.evaluate(() => ({ falas: document.querySelectorAll('#lt-texto .fx-fala').length, quem: Array.from(document.querySelectorAll('#lt-texto .fx-quem')).map((e) => e.textContent) }));
    conf(tela.falas === 3 && tela.quem.some((q) => /^Lia/.test(q)), 'CA-P4 o capítulo abre em faixas, com quem fala (' + JSON.stringify(tela) + ')');
    await page.click('#btn-play'); await page.waitForTimeout(3500);
    const som = await page.evaluate(() => Object.keys(window.__el).map((n) => ({ n, t: Math.round(window.__el[n].currentTime * 100) / 100, p: window.__el[n].paused, src: window.__el[n].src })));
    const dela = som.filter((x) => ['vozes.mp3', 'efeitos.mp3', 'musica.mp3'].includes(x.n));
    conf(dela.length === 3 && dela.every((x) => !x.p && x.t > 1.5), 'CA-P4 as três faixas tocam juntas (' + JSON.stringify(dela.map((x) => [x.n, x.t, x.p])) + ')');
    conf(dela.length === 3 && dela.every((x) => x.src.startsWith(SB + '/storage/v1/object/sign/' + BALDE + '/' + CONTA + '/cap01/') && /token=/.test(x.src)), 'CA-P4 o áudio vem do depósito por endereço assinado');
    conf(erros.length === 0, 'sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
    // sai da conta: some tudo
    await page.evaluate(() => { try { document.querySelector('#btn-play').click(); } catch (e) {} });
    await page.evaluate(() => { localStorage.removeItem('solverone.sessao.v1'); document.dispatchEvent(new CustomEvent('ch:conta')); }); await page.waitForTimeout(1200);
    a = await noAcervo(page);
    const guard = await page.evaluate(() => JSON.stringify(localStorage).includes('part_cap1'));
    conf(!a.serie && a.soltas === 0 && !guard, 'CA-P5 ao sair da conta, as particulares somem da lista e do aparelho (' + JSON.stringify(a) + ', guardado: ' + guard + ')');
    await ctx.close();

    ({ ctx, page, erros, ped } = await abrir(browser, base, {}));
    a = await noAcervo(page);
    conf(!a.serie && ped.length === 0, 'CA-P2 sem login: nada aparece e nenhum pedido vai ao depósito (' + ped.length + ' pedidos)');
    await ctx.close();

    ({ ctx, page, erros, ped } = await abrir(browser, base, { conta: OUTRA }));
    a = await noAcervo(page);
    conf(!a.serie && erros.length === 0 && ped.every((p) => p.u.indexOf(CONTA) < 0), 'CA-P3 conta sem pasta: nada aparece, sem erro, e não toca na pasta de outra conta');
    await ctx.close();

    ({ ctx, page, erros, ped } = await abrir(browser, base, { conta: CONTA, partituraQuebrada: true }));
    await noAcervo(page);
    await page.evaluate((s) => { const c = Array.from(document.querySelectorAll('#lista-acervo .hist.serie')).find((e) => e.dataset.serie === s); if (c) c.click(); }, SERIE);
    await page.waitForTimeout(600);
    await page.evaluate(() => { const e = document.querySelector('#modal .cap-item[data-id=part_cap1]'); if (e) e.click(); });
    await page.waitForTimeout(2500);
    const comum = await page.evaluate(() => ({ faixas: document.querySelectorAll('#lt-texto .fx-fala').length, texto: (document.querySelector('#lt-texto') || {}).textContent || '' }));
    conf(comum.faixas === 0 && /sino que só tocava/.test(comum.texto), 'CA-P6 sem a partitura, o capítulo abre no leitor comum com o texto');
    await ctx.close();

    console.log('Regras fixas');
    const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
    const csp = (/http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html) || [])[1] || '';
    const midia = ((csp.split(';').map((s) => s.trim()).find((s) => s.startsWith('media-src ')) || '').split(/\s+/).slice(1)).sort().join(' ');
    conf(midia === ["'self'", 'blob:', 'data:', SB].sort().join(' '), 'CA-P8 media-src: só o site, blob:, data: e o servidor da plataforma (' + midia + ')');
    const hj = fs.readFileSync(path.join(RAIZ, 'historias.json'), 'utf8');
    const pastas = fs.readdirSync(path.join(RAIZ, 'faixas')).filter((n) => fs.statSync(path.join(RAIZ, 'faixas', n)).isDirectory());
    conf(!/p[oô]ncio/i.test(hj) && pastas.join(',') === 'h_barulho_no_quintal', 'CA-P9 nada do livro particular no repositório (historias.json e faixas/ como estavam)');
  } finally { await fechar(); }
  console.log(falhas ? '\n' + falhas + ' falha(s).' : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
