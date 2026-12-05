import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createModel } from './model.js';
import { createCharts } from './charts.js';
import { createTabs, headerOnly, TABS } from './tabs.js';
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

test('el orden de las pestañas: Resumen, Foto de hoy, Escalados, Pendiente de cliente, Entrantes, Análisis tiempos, Calidad y Uso de la IA; luego, el resto', () => {
  assert.deepEqual(TABS.slice(0, 8).map(([k, l]) => [k, l]), [['resumen', 'Resumen'], ['hoy', 'Foto de hoy'], ['escalados', 'Escalados'],
    ['cliente', 'Pendiente de cliente'], ['entrada', 'Entrantes'], ['tiempos', 'Análisis tiempos'], ['calidad', 'Calidad'], ['ia', 'Uso de la IA']]);
  assert.deepEqual(TABS[8], ['sla', 'SLAs']);
  assert.equal(new Set(TABS.map(([k]) => k)).size, TABS.length);
});

test('Análisis tiempos y Calidad: pestañas nuevas, vacías por ahora; IA pasa a llamarse Uso de la IA', () => {
  const m = createModel(data()); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {} }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  const label = (k) => TABS.find(([x]) => x === k)?.[1];
  assert.equal(label('tiempos'), 'Análisis tiempos');
  assert.equal(label('calidad'), 'Calidad');
  assert.equal(label('cliente'), 'Pendiente de cliente');
  assert.equal(label('ia'), 'Uso de la IA');
  for (const k of ['calidad']) {
    const html = tabs.render(k, m.rows());
    assert.match(html, /<h3>En construcción<\/h3>/);
    assert.match(html, /class="mt-ask"/);
    assert.doesNotMatch(html, /undefined|NaN/);
  }
});

test('SISU o SGA y la prioridad: en la barra de arriba, comunes a todas las pestañas; marcan lo que está filtrado', () => {
  const tabsOf = (mm) => { const ui = { exp: {}, sort: {} }; return createTabs(mm, createCharts(mm, ui), ui, PESTANAS); };
  const m0 = createModel(data()); m0.S.sides = [{ company: 0 }, null]; m0.refilter();
  const bar = tabsOf(m0).picks();
  assert.ok(bar.startsWith('<div class="mt-seg mt-seg-sm" role="group" aria-label="SISU o SGA">'));
  assert.match(bar, /<div class="mt-seg mt-seg-sm" role="group" aria-label="Prioridad">/);
  for (const tab of ['entrada', 'escalados', 'turnos']) assert.doesNotMatch(tabsOf(m0).render(tab, m0.rows()), /data-only="(ss|pr):|aria-label="Prioridad"/, tab);
  const picks = (h) => [...h.matchAll(/<button class="mt-seg-b ([^"]*)" data-only="([^"]*)"[^>]*>([^<]*)(?:<small>(\d+)<\/small>)?<\/button>/g)].map((x) => [x[3], x[2], x[1].includes('mt-on'), x[4] ?? null]);
  const pr = (p) => `pr:${m0.DI.prio.indexOf(p)}`;
  assert.deepEqual(picks(bar), [['Todo', 'ss:', true, null], ['SISU', 'ss:0', false, null], ['SGA', 'ss:1', false, null],
    ['Todas', 'pr:', true, null], ['Crítica', pr('CRITICAL'), false, '0'], ['Alta', pr('HIGH'), false, '0'], ['Media', pr('MEDIUM'), false, '1'], ['Baja', pr('LOW'), false, '0']]);
  const m1 = createModel(data()); m1.S.sides = [{ company: 0 }, null]; m1.S.f.pr = new Set([m1.DI.prio.indexOf('HIGH')]); m1.refilter();
  assert.deepEqual(picks(tabsOf(m1).picks()).slice(3).map((x) => [x[0], x[2], x[3]]), [['Todas', false, null], ['Crítica', false, '0'], ['Alta', true, '0'], ['Media', false, '1'], ['Baja', false, '0']]);
  const m = createModel(data()); m.S.f.ss = new Set([0]); m.refilter();
  assert.match(tabsOf(m).picks(), /<button class="mt-seg-b mt-on" data-only="ss:0" aria-pressed="true"[^>]*>SISU<\/button>/);
  assert.deepEqual(m.rows().map((i) => m.DIMS.mo.label(m.C.mo[i])), ['PACKING']);
});

test('Resumen frente a otro periodo: la vista pinta la comparación de periodos que le da la composición, y sin otro periodo, el Resumen', () => {
  const m = createModel(data()); m.refilter();
  const ui = { exp: {}, sort: {} }, tabs = createTabs(m, createCharts(m, ui), ui, { ...PESTANAS, resumen: () => () => '<p>resumen</p>', periodos: () => ({ a, b }) => `<p>${a.label} frente a ${b.label}</p>` });
  assert.match(tabs.render('resumen', m.rows(), { vsPeriod: { a: { label: 'Este mes' }, b: { label: 'El anterior' } } }), /<p>Este mes frente a El anterior<\/p>/);
  assert.match(tabs.render('resumen', m.rows()), /<p>resumen<\/p>/);
});
