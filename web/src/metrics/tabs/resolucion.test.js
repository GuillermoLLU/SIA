import test from 'node:test';
import assert from 'node:assert/strict';
import { createModel } from '../model.js';
import { createCharts } from '../charts.js';
import { createTabs } from '../tabs.js';
import { data, PESTANAS } from '../fixture.js';

const render = (sides, tab = 'resolucion') => {
  const m = createModel(data()); m.S.sides = sides; m.refilter();
  const ui = { exp: {}, sort: {} }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  return tabs.render(tab, m.rows());
};

test('En qué se va el tiempo ya no está en Resolución, sin comparar ni comparando', () => {
  for (const sides of [[{ company: 0 }, null], [{ people: new Set([1]) }, { company: 0 }], [{ company: 0 }, { company: 1 }]]) assert.doesNotMatch(render(sides), /<h3>En qué se va el tiempo<\/h3>/);
});

// abiertas (Asignada, sin resolver): las de la lista
const open = (d, list) => { for (const i of list) { d.cols.st[i] = 2; d.cols.res[i] = -1; } };

test('Escalados: solo lo activo; los proyectos elegidos filtran las cifras, los proyectos y la sábana; sin elegir, todo', () => {
  const d = data();
  d.dict.vproj = ['', 'SGA', 'ITS'];
  open(d, [3]);   // las de Indra: la 2 y la 3, abiertas, de SGA y de ITS; la 0, resuelta, no cuenta
  d.cols.fl = d.cols.fl.map((x) => x | 131072);
  d.cols.vt = d.cols.vt.map(() => 1);
  d.cols.vp = d.cols.vp.map((_, i) => (i % 2 ? 2 : 1));
  const m = createModel(d); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {}, escNow: true }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  const kpiN = (h) => h.match(/Incidencias escaladas<\/div><div class="mt-kpi-v">(\d+)/)[1];
  const all = tabs.render('escalados', m.rows());
  const total = Number(kpiN(all));
  assert.ok(total > 0);
  assert.equal(total, m.today().filter((i) => m.OPEN[i]).length);   // lo resuelto, aunque esté escalado, no cuenta
  assert.ok(ui.escSheet.list.every((i) => m.OPEN[i]));
  assert.equal(Number(kpiN(tabs.render('escalados', []))), total);   // sea cual sea el periodo
  assert.match(all, /Antigüedad media/);
  assert.doesNotMatch(all, /Tiempo total medio/);
  assert.equal(ui.escSheet.list.length, total);
  assert.doesNotMatch(all, /data-jc-clear/);
  ui.jiraPick = [1];
  const one = tabs.render('escalados', m.rows());
  assert.match(one, /data-jc-clear/);
  assert.ok(Number(kpiN(one)) < total);
  assert.equal(ui.escSheet.list.length, Number(kpiN(one)));
  assert.ok(ui.escSheet.list.every((i) => m.C.vp[i] === 1));
  assert.doesNotMatch(one, /Sábana de incidencias/);
  assert.doesNotMatch(one, /undefined|NaN/);
});

test('Malos escalados: con su motivo, solo los activos, y filtrados por los proyectos elegidos', () => {
  const d = data();
  d.dict.vproj = ['', 'SGA', 'ITS'];
  open(d, [3]);   // y la 2, que ya lo está; la 0, cerrada, no sale
  d.cols.vt = d.cols.vt.map(() => 1);
  d.cols.vp = d.cols.vp.map((_, i) => (i % 2 ? 2 : 1));
  d.cols.fl = d.cols.fl.map((x, i) => x | (i === 0 ? 2097152 | 8388608 : i === 3 ? 2097152 | 4194304 : i === 2 ? 2097152 | 4194304 | 8388608 : 0) | (i > 1 ? 131072 : 0));   // las abiertas, escaladas: sus proyectos se eligen
  const m = createModel(d); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {}, escNow: true }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  const card = (h) => h.slice(h.indexOf('>Malos escalados</h3>'), h.indexOf('</section>', h.indexOf('>Malos escalados</h3>')));
  // en la pestaña: a la izquierda, cada cambio de equipo y cuántas (filtra toda la página); a la derecha, sus
  // incidencias (id y resumen), con scroll
  const tab = card(tabs.render('escalados', m.rows()));
  assert.match(tab, /<div class="mt-bad"><div class="mt-bad-list"><table><thead><tr><th>Equipo original → final o dónde se descartó<\/th><th class="mt-num">Incidencias<\/th><\/tr>/);
  // las que no cambiaron de equipo, desglosadas por el proyecto Jira en que se descartaron
  assert.match(tab, /<tr class="mt-clk " data-only="mb:-3"[^>]*><td>Descartada en SGA<\/td><td class="mt-num">1<\/td><\/tr>/);
  assert.match(tab, /<tr class="mt-clk " data-only="mb:-4"[^>]*><td>Descartada en ITS<\/td><td class="mt-num">1<\/td><\/tr>/);
  assert.match(tab, /<div class="mt-bad-list"><table><thead><tr><th>Incidencia<\/th><th>Resumen<\/th><\/tr><\/thead><tbody>/);
  assert.equal((tab.match(/<a href="[^"]*" target="_blank" rel="noopener">INC\d{12}<\/a>/g) || []).length, 2);
  assert.equal(m.DIMS.vh.get(2), 0);
  m.toggle('pr', 1); m.refilter();   // las críticas: solo la cerrada, así que ninguno
  assert.match(tabs.render('escalados', m.rows()), /Ningún mal escalado activo con estos filtros/);
});

test('¿Qué escalamos y a quién?, en Activas: una tabla de los proyectos Jira de lo escalado y activo, como la de los módulos', () => {
  const d = data();
  open(d, [0]);
  d.cols.fl[0] |= 131072;   // la crítica de Indra (abierta, TEC: SGA-1), escalada
  const m = createModel(d); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {}, escNow: true }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS), html = tabs.render('escalados', m.rows());
  const at = html.indexOf('¿Qué escalamos y a quién?'), card = html.slice(html.indexOf('<table class="mt-sc">', at), html.indexOf('</table>', at));
  const top = html.slice(0, html.indexOf('<table class="mt-sc">'));
  for (const label of ['Incidencias escaladas', 'THesc medio', 'Tesc medio', 'Antigüedad media', 'IDMTTR']) assert.ok(top.includes(label), label);
  assert.ok(top.indexOf('IDMTTR') > top.indexOf('Antigüedad media'));   // a la derecha del todo
  const heads = ui.escSheet.cols.map(([l]) => l);
  assert.ok(heads.includes('IDMTTR') && heads.includes('Título') && !heads.includes('Estado') && !heads.includes('Módulo'));
  assert.equal(ui.escSheet.cols.find(([l]) => l === 'Título')[1](m, 0), 'Etiqueta mal');
  const jc = html.slice(html.indexOf('Proyectos Jira frente a la media'), html.indexOf('<table class="mt-sc">'));
  assert.match(jc, /data-jc="1" aria-pressed="false"/);      // de partida, solo la media
  assert.doesNotMatch(jc, /class="mt-c0"/);
  assert.equal((jc.match(/class="mt-jc-panel"/g) || []).length, 3);
  for (const label of ['THesc medio', 'Tesc medio', 'Antigüedad media', 'Media global']) assert.ok(jc.includes(label), label);
  assert.doesNotMatch(jc, /undefined|NaN/);
  ui.jiraPick = [1];
  const added = tabs.render('escalados', m.rows());
  assert.match(added, /data-jc="1" aria-pressed="true"/);
  assert.equal((added.match(/class="mt-jc-d ">0 %</g) || []).length, 1);   // solo el proyecto: es el único, igual que la media en el tiempo total; sin THesc ni Tesc, nada
  assert.equal((added.match(/class="mt-jc-row"/g) || []).length, 6);   // la media y el proyecto, en las tres gráficas
  assert.doesNotMatch(html, /Unas veces se escala|Un mismo ticket/);
  assert.match(html, />Malos escalados<\/h3>/);
  const res = tabs.render('resolucion', m.rows());
  assert.doesNotMatch(res, /¿Qué escalamos y a quién\?|Proyectos Jira|Malos escalados/);
  assert.match(res, /¿Qué módulos tardan más\?/);
  assert.match(card, /<th rowspan="2" class="mt-sc-title">Proyectos Jira<\/th>/);
  assert.match(card, /data-f="vp:1"><th class="mt-r" title="SGA">SGA<\/th>/);
  assert.match(card, /Todo lo escalado a Jira/);
  assert.match(card, /Activas/);
  assert.doesNotMatch(card, /Media resol\./);   // lo activo no tiene tiempo de resolución
  assert.doesNotMatch(card, /\(sin clave Jira\)/);
  // el desglose de los tiempos por proyecto, como arriba: THesc, Tesc, Tesc-r, antigüedad e IDMTTR
  assert.match(card, />Tiempos de escalado</);
  assert.match(card, /data-sort="rs-vp:the"[^>]*>THesc<\/th><th[^>]*data-sort="rs-vp:tes"[^>]*>Tesc<\/th><th[^>]*data-sort="rs-vp:tsr"[^>]*>Tesc-r<\/th><th[^>]*data-sort="rs-vp:age"[^>]*>Antigüedad<\/th><th[^>]*data-sort="rs-vp:idm"[^>]*>IDMTTR<\/th>/);
  assert.doesNotMatch(card, /undefined|NaN/);
});

test('Escalados, en Histórico (de partida): lo escalado y resuelto del periodo, con su tiempo total; se cambia a Activas', () => {
  const d = data();
  d.cols.fl = d.cols.fl.map((x) => x | 131072);   // todas escaladas: de Indra, la 0 y la 3 resueltas y la 2 abierta
  const m = createModel(d); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {} }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  const kpiN = (h) => Number(h.match(/Incidencias escaladas<\/div><div class="mt-kpi-v">(\d+)/)[1]);
  const past = tabs.render('escalados', m.rows());
  assert.match(past, /data-esc-mode="past" aria-pressed="true"/);
  assert.match(past, /data-esc-mode="now" aria-pressed="false"/);
  assert.equal(kpiN(past), m.rows().filter((i) => !m.OPEN[i]).length);
  assert.ok(ui.escSheet.list.every((i) => !m.OPEN[i]));
  assert.match(past, /Tiempo total medio/);
  assert.doesNotMatch(past, /Antigüedad media|Tesc-r/);
  assert.match(past, />MTTR</);   // los proyectos Jira, con lo que tardan
  const pastCard = past.slice(past.indexOf('<table class="mt-sc">'), past.indexOf('</table>', past.indexOf('<table class="mt-sc">')));
  assert.match(pastCard, />Tiempos de escalado</);
  for (const c of ['the', 'tes', 'idm']) assert.match(pastCard, new RegExp(`data-sort="rs-vp:${c}"`), c);
  assert.doesNotMatch(pastCard, /rs-vp:(tsr|age)"/);   // en Histórico, sin Tesc-r ni antigüedad: ya está la media de resolución
  assert.doesNotMatch(pastCard, /undefined|NaN/);
  assert.equal(kpiN(tabs.render('escalados', [])), 0);   // depende del periodo
  assert.doesNotMatch(past, /data-only="sit:"/);
  m.toggle('sit', 3); m.refilter();   // filtrando por la situación de ahora: lo resuelto no está en ninguna; se avisa
  assert.match(tabs.render('escalados', m.rows()), /Histórico sale vacío\. <button class="mt-jc-clear" data-only="sit:">/);
  m.toggle('sit', 3); m.refilter();
  ui.escNow = true;
  const now = tabs.render('escalados', m.rows());
  assert.match(now, /data-esc-mode="now" aria-pressed="true"/);
  assert.equal(kpiN(now), 1);
  assert.match(now, /Antigüedad media/);
  assert.doesNotMatch(now, /undefined|NaN/);
});

test('Sin Jira: un KPI junto a los tiempos que, al pincharlo, filtra la pestaña por ellas; en Activas y en Histórico', () => {
  const d = data();
  d.dict.reason = ['', 'THIRD_PARTY_VENDOR_ACTION_REQD'];
  d.dict.status = ['', 'CLOSED', 'ASSIGNED', 'PENDING'];
  d.cols.st[2] = 3; d.cols.rs[2] = 1;   // la 2 (de Indra, abierta), en Pendiente de un tercero y sin Jira
  d.cols.fl = d.cols.fl.map((x) => x | 131072);   // todas escaladas; la 0 (resuelta) tiene SGA-1
  const m = createModel(d); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {}, escNow: true }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  const kpiOf = (h, l) => h.match(new RegExp(`<div class="mt-kpi ([^"]*)"([^>]*)><div class="mt-kpi-l">${l}</div><div class="mt-kpi-v">([^<]*)<`));
  let h = tabs.render('escalados', m.rows());
  assert.doesNotMatch(h, /<h3>Sin Jira<\/h3>/);   // ya no es un cuadro
  const k = kpiOf(h, 'Sin Jira');
  assert.equal(k[3], '1');
  assert.match(k[1], /mt-clk/);
  assert.match(k[2], /data-esc-nojira[^>]*aria-pressed="false"/);
  assert.ok(h.indexOf('>Sin Jira<') < h.indexOf('>THesc medio<'));   // con los tiempos
  ui.escNoJira = true;
  h = tabs.render('escalados', m.rows());
  assert.match(kpiOf(h, 'Sin Jira')[1], /mt-on/);
  assert.match(h, /Pestaña filtrada por las Sin Jira/);
  assert.deepEqual(ui.escSheet.list, [2]);
  assert.equal(kpiOf(h, 'Incidencias escaladas')[3], '1');
  assert.doesNotMatch(h, /undefined|NaN/);
  ui.escNow = false;
  h = tabs.render('escalados', m.rows());   // en Histórico: lo escalado y resuelto sin Jira (la 3; la 0 tiene SGA-1)
  assert.equal(kpiOf(h, 'Sin Jira')[3], '1');
  assert.deepEqual(ui.escSheet.list, [3]);
  ui.escNoJira = false;
  tabs.render('escalados', m.rows());
  assert.deepEqual(ui.escSheet.list, [0, 3]);
});

test('Escalados: la tabla de lo escalado se agrupa por proyecto Jira (de partida), módulo o centro, con las mismas incidencias y columnas', () => {
  const d = data();
  open(d, [0]);
  d.cols.fl[0] |= 131072;   // la crítica de Indra (abierta, TEC: SGA-1), escalada
  const m = createModel(d); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {}, escNow: true }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  const table = (h) => h.slice(h.indexOf('<div class="mt-esc-by">'), h.indexOf('</table>', h.indexOf('<div class="mt-esc-by">')));
  const picks = (h) => [...table(h).matchAll(/<button class="mt-seg-b ([^"]*)" data-esc-by="(\w+)"[^>]*>([^<]*)</g)].map((x) => [x[2], x[3], x[1].includes('mt-on')]);
  const cols = (h) => [...table(h).matchAll(/data-sort="rs-\w+:(\w+)"/g)].map((x) => x[1]);
  const jira = tabs.render('escalados', m.rows());
  assert.deepEqual(picks(jira), [['vp', 'Proyecto Jira', true], ['mo', 'Módulo', false], ['ce', 'Centro', false]]);
  assert.match(table(jira), /<th rowspan="2" class="mt-sc-title">Proyectos Jira<\/th>/);
  assert.match(table(jira), /Todo lo escalado a Jira/);
  const mod = m.DIMS.mo.label(m.C.mo[0]), ce = m.DIMS.ce.label(m.C.ce[0]);
  for (const [k, title, f, label] of [['mo', 'Módulos', `mo:${m.C.mo[0]}`, mod], ['ce', 'Centros', `ce:${m.C.ce[0]}`, ce]]) {
    ui.escBy = k;
    const h = tabs.render('escalados', m.rows()), t = table(h);
    assert.deepEqual(picks(h).find((x) => x[2])[0], k);
    assert.match(t, new RegExp(`<th rowspan="2" class="mt-sc-title">${title}</th>`));
    assert.ok(t.includes(`data-f="${f}"><th class="mt-r" title="${label}">${label}</th>`), `${k}: ${label}`);
    assert.match(t, /Todo lo escalado</);
    assert.deepEqual(cols(h), cols(jira));   // las mismas columnas
    assert.doesNotMatch(t, /undefined|NaN/);
  }
});

test('Malos escalados en la pestaña: un renglón por cambio de equipo (original → final), con cuántas, que filtra toda la página', () => {
  const d = data();
  open(d, [0, 3]);
  d.dict.vhops = ['', 'SGA → ITS', 'ITS → SGA'];
  d.cols.vh = [1, 0, 1, 2, 0];
  d.cols.fl = d.cols.fl.map((x, i) => x | ([0, 2, 3].includes(i) ? 131072 | 2097152 | 8388608 : 0));
  const m = createModel(d); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {}, escNow: true }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  const bad = m.today().filter((i) => m.OPEN[i] && m.C.fl[i] & 2097152);
  const html = tabs.render('escalados', m.rows()), card = html.slice(html.indexOf('>Malos escalados</h3>'));
  const rowsOf = (h) => [...h.slice(h.indexOf('>Malos escalados</h3>')).matchAll(/<tr class="mt-clk ([^"]*)" data-only="([^"]+)"[^>]*><td>([^<]*)<\/td><td class="mt-num">(\d+)<\/td>/g)].map((x) => [x[2], x[3], Number(x[4]), x[1].trim()]);
  const rows = rowsOf(card).map((r) => r.slice(0, 3));
  const n = (k) => bad.filter((i) => m.DIMS.mb.get(i) === k).length;
  const expected = [[1, 'SGA → ITS'], [2, 'ITS → SGA']].filter(([k]) => n(k))
    .map(([k, l]) => [`mb:${k}`, l, n(k)]).sort((a, b) => b[2] - a[2] || a[1].localeCompare(b[1]));
  assert.deepEqual(rows, expected);
  assert.equal(m.DIMS.vh.label(1), 'SGA → ITS');
  // filtrando por uno, la página entera: solo sus incidencias; en la tabla, ese destacado y los demás siguen (apagados)
  m.toggle('mb', 1); m.refilter();
  assert.ok(m.today().every((i) => m.C.vh[i] === 1));
  const after = rowsOf(tabs.render('escalados', m.rows()));
  assert.deepEqual(after.map((r) => r.slice(0, 3)), expected);
  assert.deepEqual(after.map((r) => [r[0], r[3]]), expected.map(([k]) => [k, k === 'mb:1' ? 'mt-sel' : 'mt-off']));
});
