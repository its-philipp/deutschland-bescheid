import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { statischerServer } from './static-server.mjs';

const server = await statischerServer('dist');
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM });
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 780 } });
  page.setDefaultTimeout(4000);
  async function open(path, selector) {
    await page.goto(server.base + path);
    await page.waitForSelector('astro-island:not([ssr]) ' + selector);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
    return page.locator(selector);
  }
  await page.goto(server.base);
  const links = await page.locator('a[href$="#aktenvergleich"]').evaluateAll(
    nodes => nodes.map(node => node.href)
  );
  assert.equal(new Set(links).size, 7);
  for (const link of links) {
    await page.goto(link);
    const fall = page.locator('#aktenvergleich');
    await fall.locator('summary').click();
    assert.ok(await fall.locator('blockquote').isVisible(), link);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), link);
    const stellen = page.locator('#muster mark');
    assert.equal(await stellen.count(), await page.locator('#muster li').count(), link);
    for (let i = 1; i <= await stellen.count(); i++) {
      await page.locator('#stelle-' + i).click();
      assert.equal(await page.locator(':target').getAttribute('id'), 'erklaerung-' + i);
      await page.locator('#erklaerung-' + i + ' a').click();
      assert.equal(await page.locator(':target').getAttribute('id'), 'stelle-' + i);
    }
  }
  console.log('Sieben Übungsfälle und ihre Musterverweise geprüft.');

  await open('/arbeitslosengeld-bescheid/', 'input[type=date]');
  const zahlung = page.locator('#auszahlung');
  const daten = zahlung.locator('input[type=date]');
  const ergebnis = zahlung.getByRole('status');
  await daten.first().fill('2026-02-01');
  await daten.last().fill('2026-02-28');
  await zahlung.getByLabel('Täglicher Leistungsbetrag', {exact:false}).fill('42,50');
  assert.match(await ergebnis.innerText(), /30 Tage.*1.275,00/);
  await daten.first().fill('2026-02-10');
  await zahlung.getByLabel('Gutschrift', {exact:false}).fill('800');
  assert.match(await ergebnis.innerText(), /19 Tage.*807,50.*7,50.€ darunter/s);
  await daten.last().fill('2026-03-01');
  assert.match(await ergebnis.innerText(), /Monatsende/);

  const miete = await open('/wohngeldbescheid/', '#mietvergleich');
  const status = root => root.getByRole('status').innerText();
  assert.equal(await miete.locator('select').last().inputValue(), 'IV');
  await miete.locator('input').fill('600');
  assert.match(await status(miete), /640,60/);
  await miete.locator('input').fill('420,55');
  assert.match(await status(miete), /530,95/);
  await miete.locator('select').first().selectOption('2');
  await miete.locator('select').last().selectOption('I');
  assert.match(await status(miete), /563,15/);
  await miete.locator('input').fill('1.000,00');
  assert.match(await status(miete), /Tausenderpunkt/);

  const vergleich = await open('/aufhebungs-und-erstattungsbescheid/', '#erstattungsvergleich');
  const fields = vergleich.locator('input');
  for (const [i, value] of ['720', '650', '720', '610', '180,01'].entries()) {
    await fields.nth(i).fill(value);
  }
  assert.match(await status(vergleich), /0,01.€ höher/);
  await fields.last().fill('180');
  assert.match(await status(vergleich), /stimmen rechnerisch/);
  await fields.nth(1).fill('750');
  assert.match(await status(vergleich), /gesondert/);
  await vergleich.getByText('Eingaben löschen').click();
  assert.equal(await fields.first().inputValue(), '');

  const modus = await open('/', '#modus');
  await page.fill('#aufgabe', '2026-06-08');
  assert.match(await status(page), /13. Juli 2026/);
  await modus.selectOption('ausland');
  assert.equal(await page.inputValue('#aufgabe'), '');
  await page.fill('#aufgabe', '2026-06-16');
  assert.match(await status(page), /16. September 2026/);
  console.log('Miete, Erstattung und Fristen im mobilen Layout geprüft.');
} finally {
  await browser.close();
  await server.schliessen();
}
