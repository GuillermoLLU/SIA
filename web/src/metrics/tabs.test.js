import test from 'node:test';
import assert from 'node:assert/strict';
import { createModel } from './model.js';
import { createCharts } from './charts.js';
import { createTabs, headerOnly } from './tabs.js';
import { data, PESTANAS } from './fixture.js';
import { faceTabs, FACES } from './faces.js';

test('headerOnly: las celdas pierden su filtro y su clase de clic; el de una fila entera pasa a su primera celda', () => {
  const html = '<tr class="mt-clk mt-sel" data-f="pr:1"><th class="mt-r">Alta</th><td class="mt-num mt-clkc" data-f2="pr:1|ini:0">3</td></tr>';
  const out = headerOnly(html);
  assert.equal(out, '<tr class="mt-sel"><th class="mt-clk mt-r" data-f="pr:1">Alta</th><td class="mt-num " data-f2="pr:1|ini:0">3</td>'.replace(' data-f2="pr:1|ini:0">3</td>', '>3</td>') + '</tr>');
  assert.doesNotMatch(out, /<td[^>]*data-f/);
  assert.doesNotMatch(out, /<td[^>]*mt-clk/);
});

test('headerOnly: una fila con filtro doble y sin clase en su celda; sin filtros, nada cambia; vacío, vacío', () => {
  assert.equal(headerOnly('<tr class="mt-clk " data-f2="a:1|b:2"><td>x</td></tr>'), '<tr><td class="mt-clk" data-f2="a:1|b:2">x</td></tr>');
  assert.equal(headerOnly('<tr class="mt-clk" data-f="a:1">\n  <td>x</td></tr>'), '<tr>\n  <td class="mt-clk" data-f="a:1">x</td></tr>');
  const plain = '<table><tr class="mt-tot"><td>Total</td><td class="mt-num">4</td></tr></table>';
  assert.equal(headerOnly(plain), plain);
  assert.equal(headerOnly(''), '');
});

test('en SLAs, solo en la pestaña (live), las tablas filtran por su cabecera de fila y no por sus cifras', () => {
  const m = createModel(data()); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {} }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  const live = tabs.render('sla', m.rows(), { live: true }), report = tabs.render('sla', m.rows());
  assert.doesNotMatch(live, /<td[^>]*data-f2=|<td class="mt-num[^>]*data-f=/);
  assert.match(live, /<th class="mt-r mt-clk" data-f="pr:\d+"/);
  assert.match(report, /<td[^>]*data-f2="pr:\d+\|ini:\d+"/);
  assert.doesNotMatch(tabs.render('resumen', m.rows(), { live: true }), /undefined|NaN/);
});

test('todas las pestañas de todas las vistas se pintan para el informe de Exportar PDF (sin la vista en vivo), con su vista', () => {
  const m = createModel(data()); m.refilter();
  const ui = { exp: {}, sort: {} }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  for (const f of FACES) for (const [k] of faceTabs(f.id).filter(([tab]) => !(tab in PESTANAS))) {
    const html = tabs.render(k, m.rows(), { face: f.id });
    assert.ok(html.length > 100 && !/undefined|NaN/.test(html.replace(/data-tip="[^"]*"/g, '')), `${f.id} · ${k}`);
  }
});
