import test from 'node:test';
import assert from 'node:assert/strict';
import { createModel } from '../model.js';
import { createCharts } from '../charts.js';
import { createTabs } from '../tabs.js';
import { data, PESTANAS } from '../fixture.js';

test('Escalados: la pregunta, el selector Activas / Histórico, el agrupar por y los malos escalados; sin sábana a la vista', () => {
  const m = createModel(data()); m.S.sides = [{ company: 0 }, null]; m.refilter();
  const ui = { exp: {}, sort: {} }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  for (const now of [true, false]) {
    ui.escNow = now;
    const app = tabs.render('escalados', m.rows());
    assert.match(app, /class="mt-ask"/);
    assert.match(app, /data-esc-mode=/);
    assert.match(app, /data-esc-by=/);
    assert.match(app, /Malos escalados/);
    assert.doesNotMatch(app, /Sábana de incidencias|undefined|NaN/);
  }
});

test('Escalados no compara: se ve solo el primer lado, sea una empresa o una persona', () => {
  const m = createModel(data()), ui = { exp: {}, sort: {} }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  m.S.sides = [{ company: 0 }, { company: 1 }]; m.refilter();
  let h = tabs.render('escalados', m.rows());
  assert.match(h, /no compara: se ve solo Indra/);
  assert.match(h, /Malos escalados/);
  m.S.sides = [{ people: new Set([1]) }, { company: 0 }]; m.refilter();
  h = tabs.render('escalados', m.rows());
  assert.match(h, /no compara: se ve solo ANA/);
});
