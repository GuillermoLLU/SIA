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

test('en SLAs y en SLA y calidad, solo en la pestaña (live), las tablas filtran por su cabecera de fila y no por sus cifras', () => {
  const m = createModel(data()); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {} }, tabs = createTabs(m, createCharts(m, ui), ui, { ...PESTANAS, sla: () => () => '<table><tr><th class="mt-r mt-clk" data-f="pr:1">Alta</th><td class="mt-num" data-f2="pr:1|ini:0">1</td></tr></table>' });
  for (const tab of ['sla', 'slaq']) {
    const live = tabs.render(tab, m.rows(), { live: true }), report = tabs.render(tab, m.rows());
    assert.doesNotMatch(live, /<td[^>]*data-f2=|<td class="mt-num[^>]*data-f=/, tab);
    assert.match(live, /<th class="mt-r mt-clk" data-f="pr:\d+"/, tab);
    assert.match(report, /<td[^>]*data-f2="pr:\d+\|ini:\d+"/, tab);
  }
  assert.doesNotMatch(tabs.render('resumen', m.rows(), { live: true }), /undefined|NaN/);
});

test('en la vista (live), las explicaciones de cada pestaña, en tooltips; en los informes, a la vista', () => {
  const m = createModel(data()); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {} }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  for (const tab of ['entrada', 'turnos']) {
    const live = tabs.render(tab, m.rows(), { live: true });
    assert.doesNotMatch(live, /class="mt-sub"|<p class="mt-ask"><b>[^<]*<\/b><span>/, tab);
    assert.match(live, /<h3 data-tip="[^"]+">|<section class="mt-card[^"]*" data-tip="[^"]+">/, tab);
    assert.match(tabs.render(tab, m.rows()), /<p class="mt-sub">/, tab);
  }
  assert.equal(ui.subTips, undefined);
});

test('todas las pestañas de todas las vistas se pintan para el informe de Exportar PDF (sin la vista en vivo), con su vista', () => {
  const m = createModel(data()); m.refilter();
  const ui = { exp: {}, sort: {} }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  for (const f of FACES) for (const [k] of faceTabs(f.id).filter(([tab]) => !(tab in PESTANAS))) {
    const html = tabs.render(k, m.rows(), { face: f.id });
    assert.ok(html.length > 100 && !/undefined|NaN/.test(html.replace(/data-tip="[^"]*"/g, '')), `${f.id} · ${k}`);
  }
});
