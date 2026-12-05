import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createModel } from '../model.js';
import { createCharts } from '../charts.js';
import { createCommon } from './common.js';
import { data } from '../fixture.js';
import { dayBuckets, bucketTicks } from '../plot.js';

test('la evolución del backlog, por días, semanas o meses: cada barra, lo abierto al acabar su tramo', () => {
  const m = createModel(data()); m.S.sides = [{ company: 0 }, null]; m.refilter();
  m.setPeriod(m.MIN_D, m.END_D);
  const ui = { exp: {}, sort: {} }, t = createCommon(m, createCharts(m, ui), ui);
  const evo = () => t.evolution({ only: 'backlog', span: 's8', fixedScale: true });
  const bars = (h) => (h.match(/<rect class="mt-hit"/g) || []).length;
  const days = Math.round((m.END_D - m.S.d0) / 1440);
  let h = evo();
  assert.match(h, /data-evo-step="day" aria-pressed="true"/);
  assert.equal(bars(h), days);
  ui.evoStep = 'week';
  h = evo();
  assert.match(h, /data-evo-step="week" aria-pressed="true"/);
  assert.equal(bars(h), dayBuckets(m, days, 'week').length);
  assert.match(h, /Semana del /);
  assert.match(h, /a la semana/);
  ui.evoStep = 'month';
  h = evo();
  assert.equal(bars(h), dayBuckets(m, days, 'month').length);
  assert.match(h, /al acabar el mes \(hasta la última carga\)/);
  assert.doesNotMatch(h, /undefined|NaN/);
});

test('los tramos: semanas de lunes a domingo y meses, con los extremos incompletos', () => {
  const m = createModel(data());
  m.setPeriod(0, 40 * 1440);
  const w = dayBuckets(m, 40, 'week');
  assert.deepEqual(w.slice(0, 2), [{ from: 0, to: 3 }, { from: 4, to: 10 }]);
  assert.deepEqual(w.at(-1), { from: 39, to: 39 });
  assert.deepEqual(dayBuckets(m, 40, 'month'), [{ from: 0, to: 30 }, { from: 31, to: 39 }]);
  assert.equal(dayBuckets(m, 40, 'day').length, 40);
  assert.deepEqual(bucketTicks(m, dayBuckets(m, 40, 'month'), 'month').map((x) => x.label), ['ene', 'feb']);
});

test('la evolución del backlog con la escala fija: filtrando por técnico, mantiene la del eje Y (la de todo el equipo)', () => {
  const d = data(); for (const i of [0, 1, 3]) { d.cols.st[i] = 2; d.cols.res[i] = -1; }
  const m = createModel(d); m.S.sides = [{ company: 0 }, null]; m.setPeriod(m.MIN_D, m.END_D); m.refilter();
  const ui = { exp: {}, sort: {} }, t = createCommon(m, createCharts(m, ui), ui);
  const axis = () => { const e = t.evolution({ only: 'backlog', span: 's8', fixedScale: true });
    return [...e.slice(0, e.indexOf('</svg>')).matchAll(/text-anchor="end" class="mt-axis">([^<]*)</g)].map((x) => x[1]); };
  const before = axis();
  m.S.f.as = new Set([2]); m.refilter();
  assert.ok(m.today().filter((i) => m.OPEN[i]).length < 3);
  assert.deepEqual(axis(), before);
  delete m.S.f.as; m.refilter();
});

test('la evolución más baja lleva su explicación en el tooltip del título; la normal, debajo', () => {
  const m = createModel(data()); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {} }, t = createCommon(m, createCharts(m, ui), ui);
  assert.match(t.evolution({ only: 'backlog', compact: true }), /<h3 data-tip="Cuántas había abiertas[^"]*">Evolución del backlog<\/h3>(?!<p class="mt-sub">)/);
  assert.match(t.evolution({ only: 'backlog' }), /<h3>Evolución del backlog<\/h3><p class="mt-sub">Cuántas había abiertas/);
});
