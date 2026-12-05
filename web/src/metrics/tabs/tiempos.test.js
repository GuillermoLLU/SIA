import test from 'node:test';
import assert from 'node:assert/strict';
import { createModel } from '../model.js';
import { createCharts } from '../charts.js';
import { createTabs } from '../tabs.js';
import { data, PESTANAS } from '../fixture.js';

test('Análisis tiempos: la pregunta, en qué se va el tiempo, el desglose elegido y los problemas comunes; sin sábana a la vista', () => {
  const m = createModel(data()); m.refilter();
  const ui = { exp: {}, sort: {} }, tabs = createTabs(m, createCharts(m, ui), ui, PESTANAS);
  const tab = tabs.render('tiempos', m.rows());
  assert.match(tab, /class="mt-ask"/);
  assert.ok(tab.includes('<h3>Por módulo') && !tab.includes('<h3>Por centro'), 'solo el desglose elegido');
  for (const s of ['En qué se va el tiempo', 'Problemas comunes']) assert.ok(tab.includes(s), s);
  assert.doesNotMatch(tab, /Sábana de incidencias|undefined|NaN/);
  assert.equal(tabs.render('tiempos', m.rows()), tab, 'volver a la pestaña la deja como estaba');
});
