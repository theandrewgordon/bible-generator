// Run with Node from a checkout with the frontend Playwright dependency installed.
// Each preview uses public sample material. No live pages or family data are loaded.
const {chromium} = require('../frontend/node_modules/playwright');
const {mkdirSync} = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'static/share');

(async () => {
  mkdirSync(output, {recursive: true});
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport:{width:1200, height:630}});
    await page.route(/^https?:/, route => route.abort());
    await page.goto(pathToFileURL(path.join(__dirname, 'share_cards.html')).href);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.decode()));
      if ([...document.fonts].some(font => font.status === 'error')) throw Error('Missing card font');
    });
    for (const card of await page.locator('article').all()) {
      const name = await card.getAttribute('id');
      await card.screenshot({path:path.join(output, name + '.jpg'), quality:93});
      console.log('Rendered', name);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
