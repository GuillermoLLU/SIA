import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { startMesa } from './mesa-server.js';
import { lightVars } from '../../theme/print-vars-helpers.js';
import { conMarca } from '../../ui/pruebas/ayudantes-marcas.js';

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

test('Métricas: un doble clic en los tres puntos abre su menú una sola vez', async () => {
  const { page, errors } = await open('servicio');
  await page.dblclick('[data-more]');
  assert.equal(await page.locator('[data-more-pop]').isVisible(), true);
  assert.deepEqual(errors, []);
  await page.close();
});

test('Equipo soporte: un doble clic en «Ver por mes» de Volumen cambia la vista una sola vez', async () => {
  const { page, errors } = await open('equipo');
  await page.waitForSelector(conMarca('volumen-por-dia'));
  await page.dblclick('[data-chart="volumeMonths"]');
  assert.equal(await page.locator(conMarca('volumen-por-dia')).count(), 0);
  assert.deepEqual(errors, []);
  await page.close();
});

test('Equipo soporte: un doble clic en un día de la actividad lo elige una sola vez', async () => {
  const { page, errors } = await open('equipo');
  await page.waitForSelector('[data-act-day]');
  await page.locator('[data-act-day]').nth(1).dblclick();
  await page.waitForSelector('[data-range-clear]');
  assert.equal(await page.locator(conMarca('dia-elegido')).count(), 1);
  assert.deepEqual(errors, []);
  await page.close();
});

test('Equipo soporte: arrastrar por la actividad elige los días del tramo', async () => {
  const { page, errors } = await open('equipo');
  await page.waitForSelector('[data-act-day]');
  const from = await page.locator('[data-act-day]').nth(1).boundingBox();
  const to = await page.locator('[data-act-day]').nth(3).boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 });
  await page.mouse.up();
  await page.waitForSelector('[data-range-clear]');
  assert.equal(await page.locator(conMarca('dia-elegido')).count(), 3);
  assert.deepEqual(errors, []);
  await page.close();
});

test('Actualizar: la capa de avance tapa Métricas con su porcentaje y Cancelar, que se apaga al pulsarlo; al acabar se quita y Métricas sigue con sus pestañas', async () => {
  const { page, errors } = await open('servicio');
  await page.click('[data-update]');
  await page.waitForSelector(conMarca('capa-de-la-actualizacion'));
  assert.match(await page.textContent(conMarca('porcentaje-de-la-actualizacion')), /^\d+$/);
  assert.equal(await page.isVisible(conMarca('cancelar-la-actualizacion')), true);
  await page.click(conMarca('cancelar-la-actualizacion'));
  assert.equal(await page.isDisabled(conMarca('cancelar-la-actualizacion')), true);
  await page.waitForSelector(conMarca('capa-de-la-actualizacion'), { state: 'detached' });
  assert.deepEqual([await page.locator('[data-tab]').count() > 0, errors], [true, []]);
  await page.close();
});
