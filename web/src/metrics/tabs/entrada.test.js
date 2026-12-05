import test from 'node:test';
import assert from 'node:assert/strict';
import { createModel } from '../model.js';
import { createCharts } from '../charts.js';
import { createTabs } from '../tabs.js';
import { data, PESTANAS } from '../fixture.js';

test('entrantes vs atendidas, en Entrantes, con su selector: atendidas entrantes (de partida) o totales', () => {
  const run = (evo) => {
    const d = data();
    d.cols.eV[0] = [5];
    const m = createModel(d); m.S.sides = [{ company: 0 }, null]; m.refilter();
    const ui = { exp: {}, sort: {}, evo }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS), html = tabs.render('entrada', m.rows());
    const a = html.indexOf('data-evo="flow"');
    return { sec: html.slice(html.lastIndexOf('<section', a), html.indexOf('</section>', a)), html };
  };
  const first = run(undefined), back = first.sec, flow = run('flow').sec, all = run('flowAll').sec;
  assert.deepEqual([...back.matchAll(/<button class="mt-seg-b ([^"]*)" data-evo="(\w+)"[^>]*>([^<]*)<\/button>/g)].map((x) => [x[2], x[3], x[1] === 'mt-on']),
    [['flow', 'Entrantes vs atendidas entrantes', true], ['flowAll', 'Entrantes vs atendidas totales', false]]);
  assert.match(run('backlog').sec, /data-evo="flow" aria-pressed="true"/);
  assert.ok(first.html.indexOf('% Bajas en SLA') < first.html.indexOf('data-evo="flow"'));
  assert.ok(first.html.indexOf('data-evo="flow"') < first.html.indexOf('lo que entra, lo que se cierra y lo que queda'));
  assert.match(flow, /<h3[^>]*>Entrantes frente a atendidas entrantes<\/h3>/);
  assert.match(flow, /En el periodo: 3 entrantes · 2 atendidas el día que entraron \(67 %\)<\/span>/);
  assert.match(flow, /<rect class="mt-dn-asig" /);
  assert.match(flow, /<rect class="mt-fl-res" /);
  assert.doesNotMatch(flow, /mt-trend|mt-fl-bkl/);
  assert.match(all, /<h3[^>]*>Entrantes frente a atendidas totales<\/h3>/);
  assert.match(all, /data-evo="flowAll" aria-pressed="true"/);
  assert.match(all, /2 atendidas el día que entraron \(67 %\) · 1 del backlog<\/span>/);
  assert.match(all, /<rect class="mt-fl-bkl" /);
  assert.match(all, /<i class="mt-dn-sw mt-fl-bkl"><\/i>Atendidas del backlog/);
});

test('entrantes vs atendidas: centrarse en series de lo atendido desde la leyenda; las demás, apagadas pero a la vista', () => {
  const run = (flowFocus) => {
    const m = createModel(data()); m.S.sides = [{ company: 0 }, null]; m.refilter();
    const ui = { exp: {}, sort: {}, evo: 'flow', flowFocus }, html = createTabs(m, createCharts(m, ui), ui, PESTANAS).render('entrada', m.rows());
    const a = html.indexOf('data-evo="flow"');
    return html.slice(html.lastIndexOf('<section', a), html.indexOf('</section>', a));
  };
  const on = run(undefined), off = run(['ven', 'cli']);
  assert.deepEqual([...on.matchAll(/<button class="mt-fl-tg ([^"]*)" data-flk="(\w+)" aria-pressed="(\w+)"/g)].map((x) => [x[2], x[1].trim(), x[3]]),
    [['res', '', 'false'], ['ven', '', 'false'], ['cli', '', 'false']]);
  assert.match(on, /<rect class="mt-fl-res" /);
  assert.deepEqual([...off.matchAll(/<button class="mt-fl-tg ([^"]*)" data-flk="(\w+)" aria-pressed="(\w+)"/g)].map((x) => [x[2], x[1].trim(), x[3]]),
    [['res', 'mt-off', 'false'], ['ven', 'mt-sel', 'true'], ['cli', 'mt-sel', 'true']]);
  assert.match(off, /<rect class="mt-fl-res mt-off" /);
  assert.match(off, /En el periodo, con lo marcado: 3 entrantes · 0 atendidas el día que entraron \(0 %\)/);
  assert.match(off, /Atendidas de las que entraron ese día: 1 \(1 resueltas/);
});

test('vs atendidas totales: lo del backlog sigue a lo que se mira (sin resueltas, no cuentan las del backlog resueltas)', () => {
  const run = (flowFocus) => {
    const d = data();
    d.cols.eV[0] = [5]; d.cols.eR[0] = [0, 6];
    const m = createModel(d); m.S.sides = [{ company: 0 }, null]; m.refilter();
    const ui = { exp: {}, sort: {}, evo: 'flowAll', flowFocus }, html = createTabs(m, createCharts(m, ui), ui, PESTANAS).render('entrada', m.rows());
    const a = html.indexOf('data-evo="flow"');
    return html.slice(html.lastIndexOf('<section', a), html.indexOf('</section>', a));
  };
  assert.match(run(undefined), / · 2 del backlog<\/span>/);
  assert.match(run(['ven', 'cli', 'bkl']), / · 1 del backlog<\/span>/);
  assert.match(run(['cli', 'bkl']), / · 0 del backlog<\/span>/);
  assert.match(run(['res', 'ven', 'cli']), / · 0 del backlog<\/span>/);
});

test('Entrantes: el % de lo que entra que se resuelve el mismo día en que entra', () => {
  const m = createModel(data()); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {} }, html = createTabs(m, createCharts(m, ui), ui, PESTANAS).render('entrada', m.rows());
  assert.match(html, /<div class="mt-kpi-l">% resuelto el día que entra<\/div><div class="mt-kpi-v">67 %<\/div><div class="mt-kpi-d">de lo que entró, resuelto el mismo día<\/div>/);
  assert.ok(html.indexOf('Resolvemos al día') < html.indexOf('% resuelto el día que entra'));
  assert.match(html, /En el periodo: 3 entrantes · 2 atendidas el día que entraron \(67 %\)/);
});

test('Entrantes: el % de lo que entra que se gestiona (resuelve o escala) el mismo día en que entra', () => {
  const d = data();
  d.cols.eV[2] = [Math.floor(d.cols.rep[2] / 1440)];
  const m = createModel(d); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {} }, html = createTabs(m, createCharts(m, ui), ui, PESTANAS).render('entrada', m.rows());
  assert.match(html, /<div class="mt-kpi-l">% resuelto el día que entra<\/div><div class="mt-kpi-v">67 %<\/div>/);
  assert.match(html, /<div class="mt-kpi-l">% gestionado el día que entra<\/div><div class="mt-kpi-v">100 %<\/div><div class="mt-kpi-d">de lo que entró, resuelto o escalado el mismo día<\/div>/);
  assert.ok(html.indexOf('% resuelto el día que entra') < html.indexOf('% gestionado el día que entra'));
});

test('Entrantes: de cada prioridad, el % empezado dentro de su SLA de inicio (no el reparto de lo recibido)', () => {
  const m = createModel(data()); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {} }, html = createTabs(m, createCharts(m, ui), ui, PESTANAS).render('entrada', m.rows());
  const st = (p) => m.stats(m.rows().filter((i) => m.C.pr[i] === p)).sla;
  const kpi = (l) => html.match(new RegExp(`<div class="mt-kpi-l">${l}</div><div class="mt-kpi-v">([^<]*)</div><div class="mt-kpi-d">([^<]*)</div>`))?.slice(1);
  assert.deepEqual(kpi('% Críticas en SLA'), ['100 %', `empezadas en ${m.slaLabel(1).split(' · ')[1]}`]);
  assert.equal(st(1), 1);
  assert.equal(kpi('% Medias en SLA')[0], '0 %');
  assert.equal(kpi('% Bajas en SLA')[0], '—');
  assert.doesNotMatch(html, /<div class="mt-kpi-l">% Críticas<\/div>/);
});
