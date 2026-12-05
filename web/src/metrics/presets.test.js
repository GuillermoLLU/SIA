import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createModel } from './model.js';
import { createCharts } from './charts.js';
import { createTabs } from './tabs.js';
import { data, PESTANAS } from './fixture.js';
import { PRESETS, QUICK_PRESETS, presetRange, presetOf, prevRange } from './period.js';
import { presetPick } from './quick-bar.js';
import { periodoEnPalabras as periodLabel, rangoEnPalabras as rangeLabel } from '../metricas/compartido/ayudantes-periodo.js';

// dos años cargados, con la foto el 11 de marzo de 2026 (como twoYears de period.test.js)
const twoYears = () => {
  const d = data(), year = 365 * 1440;
  d.meta.start = 2025; d.meta.first = 0; d.meta.last = 99800 + year; d.meta.snapshot += year;
  return createModel(d);
};
const apply = (m, k) => { m.setPeriod(...presetRange(m, k)); return periodLabel(m); };

test('las fechas rápidas: esta semana, este mes, el pasado, los últimos 3 meses, el año fiscal y todo; y cuál es la de ahora', () => {
  const m = twoYears();
  assert.deepEqual(PRESETS.map(([k, l]) => [k, l]), [['week', 'Esta semana'], ['month', 'Este mes'], ['prev', 'Mes pasado'], ['3m', 'Últimos 3 meses'], ['fy', 'Año fiscal'], ['all', 'Todo']]);
  // esta semana: del lunes a la foto (el 11 de marzo de 2026 es miércoles)
  assert.equal(apply(m, 'week'), '09/03/2026 – 11/03/2026');
  assert.equal(presetOf(m), 'week');
  assert.equal(rangeLabel(m, prevRange(m)), '06/03/2026 – 08/03/2026');   // el periodo anterior: los mismos días justo antes
  assert.equal(apply(m, 'month'), '01/03/2026 – 11/03/2026');
  assert.equal(presetOf(m), 'month');
  assert.equal(apply(m, 'prev'), '01/02/2026 – 28/02/2026');
  assert.equal(presetOf(m), 'prev');
  assert.equal(apply(m, '3m'), '01/01/2026 – 11/03/2026');
  assert.equal(apply(m, 'fy'), '01/02/2026 – 11/03/2026');
  assert.equal(presetOf(m), 'fy');
  m.resetPeriod();
  assert.equal(periodLabel(m), '01/03/2025 – 11/03/2026');   // el de partida: desde el mes de la abierta más antigua
  assert.equal(presetOf(m), null);
  assert.equal(apply(m, 'all'), '01/01/2025 – 11/03/2026');
  m.setPeriod(m.minuteOf(14, 3), m.minuteOf(14, 6));
  assert.equal(presetOf(m), null);
});

test('el periodo anterior: los mismos días justo antes; con meses enteros, los meses enteros de antes', () => {
  const m = twoYears();
  m.setPeriod(...presetRange(m, 'month'));   // del 1 al 11 de marzo (hasta la última carga): los 11 días de antes
  assert.equal(rangeLabel(m, prevRange(m)), '18/02/2026 – 28/02/2026');
  m.setPeriod(m.minuteOf(12, 1), m.minuteOf(14, 11));   // del 1 de enero al 10 de marzo, 69 días: los 69 de antes
  assert.equal(rangeLabel(m, prevRange(m)), '24/10/2025 – 31/12/2025');
  m.setPeriod(...presetRange(m, 'prev'));    // febrero entero
  assert.equal(rangeLabel(m, prevRange(m)), '01/01/2026 – 31/01/2026');
  m.setPeriod(m.minuteOf(12), m.minuteOf(14));   // enero y febrero
  assert.equal(rangeLabel(m, prevRange(m)), '01/11/2025 – 31/12/2025');
  m.setPeriod(m.minuteOf(14, 5), m.minuteOf(14, 10));   // del 5 al 9 de marzo: los 5 días de antes
  assert.equal(rangeLabel(m, prevRange(m)), '28/02/2026 – 04/03/2026');
  m.setPeriod(...presetRange(m, 'all'));
  assert.equal(prevRange(m), null);   // nada antes de lo cargado
});

test('las fechas rápidas que se ofrecen (quick-bar.js): sin «Este mes» ni «Mes pasado»; la de ahora, marcada', () => {
  const m = twoYears(); m.setPeriod(...presetRange(m, 'week'));
  assert.deepEqual(QUICK_PRESETS.map(([k]) => k), ['week', '3m', 'fy', 'all']);
  const html = presetPick(m);
  assert.match(html, /^<div class="mt-seg mt-seg-sm" role="group" aria-label="Fechas rápidas">/);
  for (const [k] of QUICK_PRESETS) assert.match(html, new RegExp(`data-preset="${k}"`));
  assert.doesNotMatch(html, /data-preset="(month|prev)"/);
  assert.match(html, /<button class="mt-seg-b mt-on" data-preset="week" aria-pressed="true">Esta semana<\/button>/);
  assert.match(html, /<button class="mt-seg-b " data-preset="fy" aria-pressed="false" data-tip="Clic: este periodo\.">Año fiscal<\/button>/);
  m.setPeriod(m.minuteOf(14, 3), m.minuteOf(14, 6));
  assert.doesNotMatch(presetPick(m), /mt-on|aria-pressed="true"/);
  assert.doesNotMatch(presetPick(m), /undefined|NaN/);
});

test('el Resumen no lleva las fechas rápidas ni «Comparar»: van en la barra de Métricas', () => {
  const m = twoYears(); m.S.sides = [{ company: 0 }, null]; m.setPeriod(...presetRange(m, 'month')); m.refilter();
  const ui = { exp: {}, sort: {} }, html = createTabs(m, createCharts(m, ui), ui, PESTANAS).render('resumen', m.rows());
  assert.doesNotMatch(html, /data-preset|data-res-pop|data-qco|mt-res-cmp/);
  assert.doesNotMatch(html, /undefined|NaN/);
});
