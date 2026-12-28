/* Teste do nome do app (v1.33.0). Pedido do dono em 28/Dez/2026: o app passa a se chamar "Gera Sonhos", com o
   subtítulo "O contador de histórias"; "Gera" numa cor e "Sonhos" com cada letra de uma cor. O nome em inglês ainda não
   foi escolhido: por enquanto o nome é o mesmo e só o subtítulo muda ("The storyteller").
   Tudo local (internet de mentira). Uso: node teste/marca.js */
const fs = require('fs'), path = require('path');
const { contexto, semear, vigiar, iniciar, RAIZ } = require('./comum');

let falhas = 0;
const conf = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) falhas++; };
const ANTIGO = /UM Contador de Hist|ONE Storyteller/;

async function abrir(browser, base, opc) {
  opc = opc || {};
  const { ctx } = await contexto(browser, base, { largura: opc.largura || 360, altura: 740 });
  await semear(ctx, Object.assign({ ch_config: { motorVoz: 'nativo', carregarGithub: false, musica: false, saudarAntes: false }, ch_historias: [] },
    opc.idioma ? { 'dgo:global:idioma': JSON.stringify(opc.idioma) } : {}));
  const page = await ctx.newPage();
  const erros = []; vigiar(page, erros);
  await page.goto(base + '/index.html');
  await page.waitForSelector('#tela-inicio', { state: 'attached' });
  await page.waitForTimeout(900);
  if (opc.claro) { await page.evaluate(() => document.body.classList.add('tema-claro')); await page.waitForTimeout(200); }
  return { ctx, page, erros };
}

/* o nome desenhado em `sel`: texto, cor de cada letra e a cor de fundo que está atrás dele (a primeira não transparente) */
const marca = (page, sel) => page.evaluate((s) => {
  const raiz = document.querySelector(s); if (!raiz) return null;
  const m = raiz.matches('.marca-gs') ? raiz : raiz.querySelector('.marca-gs'); if (!m) return null;
  const cor = (e) => getComputedStyle(e).color;
  const gera = m.querySelector('.mg-gera'), letras = Array.from(m.querySelectorAll('.mg-sonhos i'));
  let f = m, fundo = '';
  while (f && !fundo) { const b = getComputedStyle(f).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) fundo = b; f = f.parentElement; }
  const r = m.getBoundingClientRect(), pai = m.parentElement.getBoundingClientRect();
  return { texto: m.textContent.replace(/\s+/g, ' ').trim(), nome: m.getAttribute('aria-label') || '', gera: gera && gera.textContent, corGera: gera && cor(gera),
    letras: letras.map((e) => e.textContent).join(''), cores: letras.map(cor), fundo,
    visivel: r.width > 0 && r.height > 0, inteiro: r.right <= Math.min(window.innerWidth, pai.right) + 0.5 && m.scrollWidth <= m.clientWidth + 1 };
}, sel);
const lum = (c) => { const v = (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const confMarca = (m, onde, fundo) => {
  conf(!!m && m.visivel && m.texto === 'Gera Sonhos', onde + ': mostra "Gera Sonhos" (' + (m && m.texto) + ')');
  conf(!!m && m.gera === 'Gera' && m.letras === 'Sonhos', onde + ': "Gera" é um bloco e "Sonhos" são seis letras');
  conf(!!m && new Set(m.cores).size === 6 && !m.cores.includes(m.corGera), onde + ': "Gera" de uma cor e cada letra de "Sonhos" de outra (' + (m ? new Set(m.cores).size : 0) + ' cores)');
  const f = fundo || (m && m.fundo);
  const piores = m && f ? [m.corGera].concat(m.cores).map((c) => Math.round(contraste(c, f) * 10) / 10) : [0];
  conf(Math.min.apply(null, piores) >= 3, onde + ': todas as letras se leem contra o fundo (contraste mínimo ' + Math.min.apply(null, piores) + ', pede 3)');
};

(async () => {
  const { base, browser, fechar } = await iniciar();
  try {
    console.log('1. Topo do app, em 360 px');
    let { ctx, page, erros } = await abrir(browser, base);
    let m = await marca(page, '#hd-marca');
    confMarca(m, 'topo');
    conf(!!m && m.inteiro, 'topo: o nome aparece inteiro, sem reticências');
    const topo = await page.evaluate(() => ({ rotulo: document.querySelector('#hd-marca').getAttribute('aria-label'), sub: document.querySelector('#sub-hd').textContent,
      escondido: !!document.querySelector('#hd-marca .marca-gs [aria-hidden=true]'), titulo: document.title, rola: document.documentElement.scrollWidth > window.innerWidth + 1 }));
    conf(/^Gera Sonhos/.test(topo.rotulo) && topo.escondido, 'topo: quem ouve a tela escuta "Gera Sonhos", não letra por letra (' + topo.rotulo + ')');
    conf(/bo[am] (dia|tarde|noite)/.test(topo.sub), 'topo: a linha miúda continua sendo a saudação (' + topo.sub + ')');
    conf(/^Gera Sonhos/.test(topo.titulo) && /contador de histórias/i.test(topo.titulo), 'a aba do navegador diz o nome e o subtítulo (' + topo.titulo + ')');
    conf(!topo.rola, 'a página não rola para o lado');

    console.log('2. Início: o nome e o subtítulo na capa');
    m = await marca(page, '#capa');
    confMarca(m, 'capa', 'rgb(20, 15, 34)');
    const capa = await page.evaluate(() => { const s = document.querySelector('#capa .mg-sub'); const r = s && s.getBoundingClientRect(), c = document.querySelector('#capa').getBoundingClientRect();
      return { sub: s && s.textContent.trim(), dentro: !!r && r.width > 0 && r.left >= c.left && r.right <= c.right + 0.5, frase: document.querySelector('#capa .frase').textContent }; });
    conf(capa.sub === 'O contador de histórias' && capa.dentro, 'capa: subtítulo "O contador de histórias", dentro da capa (' + capa.sub + ')');
    conf(/Escolhe uma/.test(capa.frase), 'capa: a frase de sempre continua lá');

    console.log('3. Menu ☰ e Sobre');
    await page.click('#btn-menu'); await page.waitForTimeout(500);
    m = await marca(page, '.gaveta .gv-topo');
    confMarca(m, 'menu');
    const menu = await page.evaluate(() => (document.querySelector('.gaveta .mg-sub') || {}).textContent || '');
    conf(menu.trim() === 'O contador de histórias', 'menu: subtítulo embaixo do nome (' + menu + ')');
    await page.click('.gaveta [data-gv=fechar]'); await page.waitForTimeout(400);
    await page.click('nav.tabs button[data-tela=config]'); await page.waitForTimeout(500);
    m = await marca(page, '#sobre-marca');
    confMarca(m, 'Sobre');
    const corpo = await page.evaluate(() => document.body.innerText + ' ' + Array.from(document.querySelectorAll('[aria-label],[alt],[title]')).map((e) => (e.getAttribute('aria-label') || '') + (e.getAttribute('alt') || '') + (e.getAttribute('title') || '')).join(' '));
    conf(!ANTIGO.test(corpo), 'o nome antigo não aparece em nenhum lugar da tela');
    conf(erros.length === 0, 'sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
    await ctx.close();

    console.log('4. Tema claro');
    ({ ctx, page, erros } = await abrir(browser, base, { claro: true }));
    confMarca(await marca(page, '#hd-marca'), 'topo no tema claro', 'rgb(246, 242, 255)');
    confMarca(await marca(page, '#capa'), 'capa no tema claro (a capa é escura nos dois temas)', 'rgb(20, 15, 34)');
    await page.click('#btn-menu'); await page.waitForTimeout(500);
    confMarca(await marca(page, '.gaveta .gv-topo'), 'menu no tema claro');
    await ctx.close();

    console.log('5. Em inglês: o mesmo nome (o nome em inglês ainda não foi escolhido) e o subtítulo traduzido');
    ({ ctx, page, erros } = await abrir(browser, base, { idioma: 'en' }));
    m = await marca(page, '#hd-marca');
    conf(!!m && m.texto === 'Gera Sonhos' && m.inteiro, 'topo em inglês: "Gera Sonhos" inteiro');
    const en = await page.evaluate(() => ({ capa: (document.querySelector('#capa .mg-sub') || {}).textContent || '', titulo: document.title }));
    conf(en.capa.trim() === 'The storyteller', 'capa em inglês: subtítulo "The storyteller" (' + en.capa + ')');
    await page.click('#btn-menu'); await page.waitForTimeout(500);
    const enMenu = await page.evaluate(() => (document.querySelector('.gaveta .mg-sub') || {}).textContent || '');
    conf(enMenu.trim() === 'The storyteller', 'menu em inglês: subtítulo "The storyteller" (' + enMenu + ')');
    conf(!ANTIGO.test(await page.evaluate(() => document.body.innerText)), 'em inglês o nome antigo também não aparece');
    conf(erros.length === 0, 'sem erro na tela (' + erros.slice(0, 2).join(' | ') + ')');
    await ctx.close();

    console.log('6. Computador (1100 px)');
    ({ ctx, page, erros } = await abrir(browser, base, { largura: 1100 }));
    m = await marca(page, '#hd-marca');
    conf(!!m && m.texto === 'Gera Sonhos' && m.inteiro, 'topo no computador: "Gera Sonhos" inteiro');
    await ctx.close();

    console.log('7. Instalação e arquivos');
    const man = JSON.parse(fs.readFileSync(path.join(RAIZ, 'manifest.json'), 'utf8'));
    conf(man.name === 'Gera Sonhos' && man.short_name === 'Gera Sonhos' && /contador de histórias/i.test(man.description), 'app instalado: nome "Gera Sonhos" e a descrição diz que é o contador de histórias');
    const cfg = fs.readFileSync(path.join(RAIZ, 'diretrizes-config.js'), 'utf8'), app = fs.readFileSync(path.join(RAIZ, 'app.js'), 'utf8'), html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
    conf(/nome:\s*\{\s*pt:\s*'Gera Sonhos'/.test(cfg), 'módulo comum (avisos, termos, e-mails): nome "Gera Sonhos"');
    conf(/artist:\s*'Gera Sonhos'/.test(app), 'tela bloqueada do celular: "Gera Sonhos"');
    const sobrou = (app + html + cfg).split('\n').filter((l) => ANTIGO.test(l) && !/'O app agora se chama UM Contador de Histórias'/.test(l) && !/^\s*(\/\*|\*|\/\/)|UM Contador de Histórias\s+—\s+configuracao/.test(l));
    conf(sobrou.length === 0, 'o nome antigo só fica na linha antiga das Novidades (' + sobrou.length + ' sobra(s)' + (sobrou[0] ? ': ' + sobrou[0].trim().slice(0, 80) : '') + ')');
  } finally { await fechar(); }
  console.log(falhas ? '\n' + falhas + ' falha(s).' : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
