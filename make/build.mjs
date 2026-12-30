// node make/build.mjs URL OUTDIR : folds everything, checks it, writes screenshots, the card and the PDFs
const { chromium } = await import(process.env.PLAYWRIGHT);
const [url, out] = process.argv.slice(2);
const docs = new URL('../docs/', import.meta.url).pathname;
const b = await chromium.launch();
for (const w of [390, 1000]) {
  const p = await b.newPage({ viewport: { width: w, height: 800 } });
  p.on('pageerror', e => console.log('ERROR', e.message));
  await p.goto(url); await p.waitForSelector('.ready');
  const wide = id => p.evaluate(id => {
    const s = document.querySelector(id), W = s.getBoundingClientRect(), art = s.querySelector('.art').getBoundingClientRect();
    return [...s.querySelectorAll('.row span')].filter(x => x.getBoundingClientRect().right > art.left - 2).map(x => x.textContent);
  }, id);
  console.log(w, 'too wide:', await wide('#robin'), 'page overflow:', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await p.screenshot({ path: `${out}/${w}-1.png`, fullPage: true });
  const fold = async id => {
    const n = await p.locator(`${id} .crease`).count();
    for (let i = 0; i < n; i++) { await p.locator(`${id} .crease`).nth(i).click(); await p.waitForTimeout(i === 1 ? 330 : 750); if (i === 1) await p.screenshot({ path: `${out}/${w}-mid${id.slice(1)}.png`, fullPage: true }); }
    await p.waitForTimeout(800);
    console.log(n, 'pleats:', await p.locator(`${id} .sr`).textContent());
  };
  await fold('#robin'); await p.screenshot({ path: `${out}/${w}-2.png`, fullPage: true });
  await p.click('#post'); await p.waitForTimeout(900);
  console.log(w, 'too wide:', await wide('#pam'));
  await p.screenshot({ path: `${out}/${w}-3.png`, fullPage: true });
  await fold('#pam'); await p.screenshot({ path: `${out}/${w}-4.png`, fullPage: true });
  console.log('end shown:', await p.isVisible('#end'));
}
const c = await b.newPage({ viewport: { width: 1200, height: 630 } });
await c.goto(url); await c.waitForSelector('.ready');
await c.addStyleTag({ content: '.sheet{width:900px!important}h1{font-size:44px!important}#hint{display:none}' });
await c.screenshot({ path: docs + 'card.png' });
for (const [f, format] of [['a4', 'A4'], ['letter', 'Letter']]) {
  await c.goto(url + '?print'); await c.waitForSelector('.ready');
  await c.pdf({ path: `${docs}lamp-${f}.pdf`, format, margin: { top: '12mm', bottom: '8mm', left: '12mm', right: '12mm' }, printBackground: true });
}
await b.close();
