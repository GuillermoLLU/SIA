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
