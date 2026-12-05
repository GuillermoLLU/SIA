import test from 'node:test';
import assert from 'node:assert/strict';
import { createModel } from '../model.js';
import { createCharts } from '../charts.js';
import { createTabs } from '../tabs.js';
import { data, PESTANAS } from '../fixture.js';

// En Servicio y en Equipo (ui.periodOnly: metrics-view.js), solo lo de las fechas de arriba: sin «Abiertas ahora / Del
// periodo», aunque se viniera de lo abierto ahora. En Técnicas, el selector se queda.
test('Servicio y Equipo: Escalados, sin el selector de abiertas ahora y solo del periodo', () => {
  const m = createModel(data()); m.refilter();
  const MODE = /data-esc-mode=/;
  const ui = { exp: {}, sort: {}, escNow: true, periodOnly: true }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  const html = tabs.render('escalados', m.rows(), { face: 'servicio', live: true });
  assert.doesNotMatch(html, MODE);
  assert.doesNotMatch(html, /Abiertas ahora|undefined|NaN/);
  ui.periodOnly = false;   // Técnicas
  assert.match(tabs.render('escalados', m.rows(), { face: 'tecnicas', live: true }), MODE);
});
