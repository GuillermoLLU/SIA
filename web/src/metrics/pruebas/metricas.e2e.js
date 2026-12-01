import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { startMesa } from './mesa-server.js';
import { lightVars } from '../../theme/print-vars-helpers.js';

let mesa, browser;
before(async () => {
  mesa = await startMesa();
  browser = await chromium.launch({ channel: 'chrome', headless: true });
});
after(async () => {
  await browser?.close();
  await mesa?.close();
});

const open = async (face, theme = 'light') => {
  const page = await browser.newPage({ acceptDownloads: true });
  const errors = [], navs = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('framenavigated', (frame) => { if (frame === page.mainFrame()) navs.push(frame.url()); });
  await page.addInitScript((id) => localStorage.setItem('sia-theme', id), theme);
  await page.goto(mesa.url);
  await page.click(`[data-face="${face}"]`);
  await page.waitForSelector('.mt-tabs');
  return { page, errors, navs };
};
const previews = (page) => page.locator('.mt-modal-preview').count();

test('Servicio: fechas rápidas, Exportar PDF en tema claro, soltar fuera y doble clic en exportar y descargar', async () => {
  const { page, errors, navs } = await open('servicio', 'dark');
  await page.click('[data-calendar]');
  await page.click('[data-preset="week"]');
  await page.click('[data-calendar]');
  assert.equal(await page.getAttribute('[data-preset="week"]', 'aria-pressed'), 'true');
  await page.keyboard.press('Escape');

  await page.click('[data-export-tab]');
  await page.waitForSelector('[data-print]:not([disabled])');
  const style = await page.evaluate(() => document.querySelector('.mt-preview-sheet').contentDocument.documentElement.getAttribute('style'));
  assert.equal(style, lightVars('dark'));

  const title = await page.locator('#mt-preview-title').boundingBox();
  await page.mouse.move(title.x + 10, title.y + 5);
  await page.mouse.down();
  await page.mouse.move(5, 5, { steps: 5 });
  await page.mouse.up();
  assert.equal(await previews(page), 1);
  await page.mouse.click(5, 5);
  assert.equal(await previews(page), 0);

  await page.dblclick('[data-export-tab]');
  await page.waitForSelector('.mt-modal-preview');
  assert.equal(await previews(page), 1);
  await page.click('.mt-modal-preview [data-close]');

  const downloads = [];
  page.on('download', (d) => downloads.push(d.suggestedFilename()));
  await page.dblclick('[data-export-sheet]');
  await page.waitForTimeout(1500);
  assert.equal(downloads.length, 1);
  assert.match(downloads[0], /^incidencias-resumen-\d{4}-\d\d-\d\d\.csv$/);
  assert.deepEqual(errors, []);
  assert.deepEqual(navs, [mesa.url]);
  await page.close();
});

test('Técnicas y Equipo: Análisis tiempos con sus fases y Equipo soporte desde metrics/equipo', async () => {
  const { page, errors, navs } = await open('tecnicas');
  await page.click('[data-tab="tiempos"]');
  const times = await page.locator('[data-main]').innerText();
  assert.match(times, /Escaladas/);
  assert.match(times, /Sin escalar/);
  assert.doesNotMatch(times, /undefined|NaN/);
  await page.goto(mesa.url);
  await page.click('[data-face="equipo"]');
  await page.waitForSelector('.wk-panel');
  assert.match(await page.locator('.wk-panel').innerText(), /persona a persona/i);
  assert.deepEqual(errors, []);
  assert.deepEqual(navs, [mesa.url, mesa.url]);
  await page.close();
});
