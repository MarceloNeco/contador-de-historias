/* Correções de segurança de dezembro de 2026 (ficha: docs/specs/correcoes-seguranca-2026-12.md).
   Uso: NODE_PATH=$(npm root -g) node teste/seguranca.js */
const fs = require('fs'), path = require('path');
const { contexto, semear, vozDeMentira, vigiar, iniciar, RAIZ } = require('./comum');

const falhas = [];
const conferir = (ok, msg) => { if (!ok) { falhas.push(msg); console.log('  ✗ ' + msg); } else console.log('  ✓ ' + msg); };
const ler = (f) => fs.readFileSync(path.join(RAIZ, f), 'utf8');

/* ---------- 1. cofre, CSP e SQL (sem navegador) ---------- */
function estaticos() {
  console.log('1. cofre, CSP e SQL');
  const v = (/VERSAO = '(\d+)\.(\d+)\.(\d+)'/.exec(ler('cofre.js')) || []).slice(1).map(Number);
  conferir(v.length === 3 && (v[0] > 1 || (v[0] === 1 && (v[1] > 6 || (v[1] === 6 && v[2] >= 1)))), 'CA1 cofre.js na 1.6.1 ou maior (está na ' + v.join('.') + ')');

  const csp = (/http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(ler('index.html')) || [])[1] || '';
  const regra = (nome) => ((csp.split(';').map(s => s.trim()).find(s => s.startsWith(nome + ' ')) || '').split(/\s+/).slice(1));
  const fontes = csp.split(/[;\s]+/).filter(s => /^https:/.test(s));
  const soServico = fontes.filter(s => /^https:\/\/(cdn\.jsdelivr\.net|unpkg\.com)\/?$/.test(s));
  conferir(soServico.length === 0, 'CA2 a CSP não libera um serviço de bibliotecas inteiro (achou: ' + (soServico.join(' ') || 'nada') + ')');
  const largas = fontes.filter(s => /cdn\.jsdelivr\.net|unpkg\.com/.test(s) && !/\/npm\/(tesseract\.js(-core)?@v?\d+\.\d+\.\d+|@tesseract\.js-data)\/$|unpkg\.com\/tesseract\.js@\d+\.\d+\.\d+\/$/.test(s));
  conferir(largas.length === 0, 'CA2 do jsDelivr e do unpkg só entram as pastas do Tesseract, com versão (largas demais: ' + (largas.join(' ') || 'nenhuma') + ')');
  conferir(!/tessdata\.projectnaptha\.com/.test(csp), 'CA2 a CSP não libera endereço que o app não usa (tessdata.projectnaptha.com)');
  // CA3: o que a leitura de foto baixa tem de caber na CSP (endereço começa por uma fonte liberada que termina em "/")
  const cabe = (url, lista) => lista.some(f => f.endsWith('/') ? url.startsWith(f) : (url === f || url.startsWith(f + '/')));
  const dz = ler('diretrizes.js');
  const bibliotecas = (dz.match(/https:\/\/(?:cdn\.jsdelivr\.net|unpkg\.com)\/[^'"\s]+tesseract\.min\.js/g) || []);
  conferir(bibliotecas.length >= 2 && bibliotecas.every(u => cabe(u, regra('script-src'))), 'CA3 a biblioteca da leitura de foto cabe no script-src (' + bibliotecas.length + ' endereços)');
  const ver = (/tesseract\.js@(\d+\.\d+\.\d+)/.exec(bibliotecas[0] || '') || [])[1];
  const doMotor = ['https://cdn.jsdelivr.net/npm/tesseract.js@v' + ver + '/dist/worker.min.js',
    'https://cdn.jsdelivr.net/npm/tesseract.js-core@v' + ver + '/tesseract-core-simd-lstm.wasm.js'];
  conferir(doMotor.every(u => cabe(u, regra('script-src'))), 'CA3 o motor da leitura de foto (worker e core) cabe no script-src');
  const idioma = 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/por/4.0.0_best_int/por.traineddata.gz';
  conferir(cabe(idioma, regra('connect-src')) && doMotor.every(u => cabe(u, regra('connect-src'))), 'CA3 os idiomas e o motor cabem no connect-src');

  // CA9: no rascunho do SQL, o que não está publicado só mostra id, publicada e atualizado_em
  const sql = ler('supabase/contador-de-historias-v1.sql');
  const corpo = (/create or replace function public\.conta_acervo_mudancas[\s\S]*?\$\$([\s\S]*?)\$\$/.exec(sql) || [])[1] || '';
  const lista = (corpo.split(/\bfrom\b/i)[0] || '').replace(/^\s*select\s+/i, '');
  const soltas = lista.replace(/case when p\.estado = 'publicada' then p\.\w+ end/g, '').match(/p\.\w+/g) || [];
  const permitidas = ['p.id', 'p.estado', 'p.atualizado_em'];
  conferir(/p\.estado = 'publicada' or p\.publicada_em is not null/.test(corpo), 'CA9 o que nunca foi publicado (em revisão, recusado) nem aparece na lista de mudanças');
  conferir(corpo && soltas.every(c => permitidas.includes(c)), 'CA9 conta_acervo_mudancas só solta id, publicada e atualizado_em do que não é público (soltas: ' + [...new Set(soltas)].join(', ') + ')');
}

/* ---------- 2. link de entrada: só o e-mail pedido, por 1 hora ---------- */
const jwt = (email) => 'x.' + Buffer.from(JSON.stringify({ email, sub: 'u-' + email, exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url') + '.y';
async function retorno(browser, base, pedido, emailDoLink, servidorDiz) {
  const { ctx } = await contexto(browser, base, { largura: 390, altura: 800 });
  // o "servidor" diz de quem é o link (undefined = o mesmo e-mail escrito no link; null = recusa o link)
  await ctx.route(/\/auth\/v1\/user(\?|$)/, (route) => {
    const dono = servidorDiz === undefined ? emailDoLink : servidorDiz;
    if (!dono) return route.fulfill({ status: 401, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"msg":"invalid JWT"}' });
    route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ id: 'u1', email: dono }) });
  });
  await vozDeMentira(ctx);
  await semear(ctx, { ch_config: { motorTexto: 'gemini', motorVoz: 'nativo', saudarAntes: true }, ch_historias: [], ch_assist: { tour: true, vistas: {} } });
  if (pedido !== undefined) await ctx.addInitScript((p) => { if (!sessionStorage.getItem('__ped')) { sessionStorage.setItem('__ped', '1'); localStorage.setItem('ch_conta_pedido', p); } }, pedido);
  const page = await ctx.newPage(); const erros = []; vigiar(page, erros);
  await page.goto(base + '/index.html#access_token=' + jwt(emailDoLink) + '&refresh_token=r1&expires_in=3600&type=signup');
  await page.waitForSelector('#tela-inicio', { state: 'attached' });
  await page.waitForTimeout(1500);
  const estado = async () => page.evaluate(() => ({
    conta: (JSON.parse(localStorage.getItem('solverone.sessao.v1') || 'null') || {}).email || '',
    pergunta: !!document.querySelector('#sv-ret-sim'), texto: (document.querySelector('#sv-ret-sim') ? document.querySelector('#sv-ret-sim').closest('dialog, .modal, body').textContent : ''),
    pedido: localStorage.getItem('ch_conta_pedido'), hash: location.hash, aviso: (document.querySelector('.toast, #toast') || {}).textContent || '' }));
  return { ctx, page, estado };
}
async function links(browser, base) {
  console.log('2. link de entrada');
  const agora = Date.now(), ped = (email, quando) => JSON.stringify({ quando, email });
  let r = await retorno(browser, base, ped('ana@exemplo.com', agora - 5 * 60e3), 'ana@exemplo.com'); let e = await r.estado();
  conferir(e.conta === 'ana@exemplo.com' && !e.pergunta, 'CA4 pedido para A há 5 min + link de A: entra sozinho (conta: ' + (e.conta || 'nenhuma') + ')');
  conferir(e.pedido === null && e.hash === '', 'CA4 o pedido é gasto e o link some do endereço');
  await r.ctx.close();
  r = await retorno(browser, base, ped('Ana@Exemplo.com ', agora - 5 * 60e3), 'ana@exemplo.com'); e = await r.estado();
  conferir(e.conta === 'ana@exemplo.com', 'CA4 maiúsculas e espaço no e-mail pedido não atrapalham');
  await r.ctx.close();

  r = await retorno(browser, base, ped('ana@exemplo.com', agora - 5 * 60e3), 'outro@exemplo.com'); e = await r.estado();
  conferir(!e.conta && e.pergunta && /outro@exemplo\.com/.test(e.texto), 'CA5 pedido para A + link de B: não entra e pergunta mostrando B');
  await r.page.click('#sv-ret-nao'); await r.page.waitForTimeout(400); e = await r.estado();
  conferir(!e.conta, 'CA5 "Não fui eu" não conecta');
  await r.ctx.close();
  r = await retorno(browser, base, ped('ana@exemplo.com', agora - 5 * 60e3), 'outro@exemplo.com');
  await r.page.click('#sv-ret-sim'); await r.page.waitForTimeout(600); e = await r.estado();
  conferir(e.conta === 'outro@exemplo.com', 'CA5 "Sim, sou eu" conecta');
  await r.ctx.close();

  r = await retorno(browser, base, ped('ana@exemplo.com', agora - 61 * 60e3), 'ana@exemplo.com'); e = await r.estado();
  conferir(!e.conta && e.pergunta, 'CA6 pedido para A há 61 min + link de A: pergunta');
  await r.ctx.close();

  r = await retorno(browser, base, String(agora - 5 * 60e3), 'ana@exemplo.com'); e = await r.estado();
  conferir(!e.conta && e.pergunta, 'CA7 pedido no formato antigo (só a hora): pergunta');
  await r.ctx.close();
  r = await retorno(browser, base, ped('', agora - 5 * 60e3), 'ana@exemplo.com'); e = await r.estado();
  conferir(!e.conta && e.pergunta, 'CA7 pedido sem e-mail (Google): pergunta');
  await r.ctx.close();

  r = await retorno(browser, base, undefined, 'ana@exemplo.com'); e = await r.estado();
  conferir(!e.conta && e.pergunta, 'CA8 sem pedido nenhum: pergunta');
  await r.ctx.close();

  // CA10: o e-mail que vale é o que o servidor diz, não o que está escrito no link (que qualquer um escreve)
  r = await retorno(browser, base, ped('ana@exemplo.com', agora - 5 * 60e3), 'ana@exemplo.com', 'atacante@exemplo.com'); e = await r.estado();
  conferir(!e.conta && e.pergunta && /atacante@exemplo\.com/.test(e.texto) && !/ana@exemplo\.com/.test(e.texto), 'CA10 link que DIZ ser de A mas o servidor diz que é de B: não entra, e a pergunta mostra B');
  await r.ctx.close();
  r = await retorno(browser, base, ped('ana@exemplo.com', agora - 5 * 60e3), 'ana@exemplo.com', null); e = await r.estado();
  conferir(!e.conta && !e.pergunta, 'CA10 link que o servidor recusa: não entra nem pergunta');
  await r.ctx.close();
  r = await retorno(browser, base, ped('ana@exemplo.com', agora + 30 * 60e3), 'ana@exemplo.com'); e = await r.estado();
  conferir(!e.conta && e.pergunta, 'CA11 pedido com hora no futuro (relógio mexido): pergunta');
  await r.ctx.close();
}

(async () => {
  estaticos();
  const amb = await iniciar();
  try { await links(amb.browser, amb.base); } finally { await amb.fechar(); }
  console.log(falhas.length ? '\n' + falhas.length + ' falha(s).' : '\nTudo certo.');
  process.exit(falhas.length ? 1 : 0);
})();
