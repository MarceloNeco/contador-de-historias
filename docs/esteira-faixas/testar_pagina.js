// Abre a página num navegador de teste e passa por todos os capítulos.
// Uso: node testar_pagina.js <endereço da página> <foto.png>
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 420, height: 900 } });
  const erros = []; pg.on('pageerror', e => erros.push(String(e))); pg.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await pg.goto(process.argv[2]); await pg.waitForSelector('#texto .fala');
  const n = await pg.locator('#caps button').count();
  for (let i = 0; i < n; i++) {
    await pg.locator('#caps button').nth(i).click(); await pg.waitForTimeout(300);
    console.log(i, await pg.locator('#titulo').textContent(), '| falas:', await pg.locator('#texto .fala').count(),
      '| aviso "vozes a caminho":', await pg.locator('#caminho').isVisible(), '| botão ouvir:', await pg.locator('#play').isVisible());
  }
  if (process.argv[3]) await pg.screenshot({ path: process.argv[3] });
  console.log('erros:', JSON.stringify(erros)); await b.close();
})();
