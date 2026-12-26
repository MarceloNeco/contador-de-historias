/* Grava os efeitos sonoros do próprio app (módulo Som do app.js, sons feitos em código) em arquivos, para a faixa de
   efeitos de uma história comum gravada com voz aberta.
   Uso: node gravar_efeitos.js <raiz do app> <pasta de saída> som1 som2 ...
   Toca cada som no app (volume de fábrica) num navegador de teste e grava o que sai (WebM/Opus). Nada vem de fora. */
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(process.argv[2]);
const C = require(path.join(RAIZ, 'teste', 'comum.js'));
const { chromium } = require('playwright');
(async () => {
  const saida = process.argv[3], sons = process.argv.slice(4);
  const { servidor, base } = await C.servir(0);
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const { ctx } = await C.contexto(browser, base);
  await ctx.addInitScript(() => {
    const ligar = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest) {
      if (dest instanceof AudioDestinationNode) {
        const c = dest.context;
        if (!c.__gravar) c.__gravar = c.createMediaStreamDestination();
        ligar.call(this, c.__gravar); window.__saida = c.__gravar;
      }
      return ligar.apply(this, arguments);
    };
  });
  const page = await ctx.newPage();
  await page.goto(base + '/index.html'); await page.waitForTimeout(1500);
  for (const som of sons) {
    const r = await page.evaluate(async (som) => {
      // o módulo Som fica fechado dentro do app: o som é pedido pelo botão de teste das Configurações (o mesmo código)
      const DUR = { chuva: 13, vento: 9, mar: 13, floresta: 11, fogueira: 11, noite: 10 };   // DURACAO_SOM do app.js
      const bt = document.querySelector('#sons-teste button[data-som="' + som + '"]');
      if (!bt) throw new Error('som desconhecido: ' + som);
      document.querySelector('#sons-teste button[data-som="fim"]').click(); await new Promise((r) => setTimeout(r, 800));
      if (!window.__saida) { bt.click(); await new Promise((r) => setTimeout(r, 500)); document.querySelector('#sons-teste button[data-som="fim"]').click(); await new Promise((r) => setTimeout(r, 1500)); }
      const amb = !!DUR[som], seg = amb ? DUR[som] + 4.5 : 3.2;
      const rec = new MediaRecorder(window.__saida.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 256000 });
      const partes = []; rec.ondataavailable = (e) => partes.push(e.data);
      const fim = new Promise((r) => { rec.onstop = r; });
      rec.start(); await new Promise((r) => setTimeout(r, 300));   // 0,3 s de silêncio antes: o corte tira depois
      bt.click(); await new Promise((r) => setTimeout(r, seg * 1000));
      rec.stop(); await fim;
      const b = new Uint8Array(await new Blob(partes).arrayBuffer()); let x = '';
      for (let i = 0; i < b.length; i += 0x8000) x += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
      return { b64: btoa(x), amb, seg };
    }, som);
    fs.writeFileSync(path.join(saida, som + '.webm'), Buffer.from(r.b64, 'base64'));
    console.log(som, r.amb ? 'ambiente' : 'pontual', r.seg + ' s', fs.statSync(path.join(saida, som + '.webm')).size + ' bytes');
  }
  await browser.close(); servidor.close();
})().catch((e) => { console.error(e); process.exit(1); });
