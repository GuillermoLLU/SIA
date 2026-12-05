import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimar, quedaTexto } from '../ayudantes-estimacion.js';

test('sin cifras, lo que suele tardar menos lo que lleva, nunca menos del 15 %, sin ser de fiar', () => {
  assert.deepEqual(estimar({}, 0), { s: 5, known: false });
  assert.deepEqual(estimar({}, 3000), { s: 2, known: false });
  assert.deepEqual(estimar({}, 10000), { s: 0.75, known: false });
});

test('con cifras, los dos primeros segundos aún no dicen nada', () => {
  assert.deepEqual(estimar({ done: 10, total: 100 }, 1999), { s: 3.001, known: false });
});

test('con cifras y dos segundos o más, lo que falta a su ritmo, de fiar', () => {
  assert.deepEqual(estimar({ done: 10, total: 100 }, 2000), { s: 18, known: true });
  assert.deepEqual(estimar({ done: 50, total: 100 }, 4000), { s: 4, known: true });
});

test('sin ninguna borrada aún, no hay ritmo', () => {
  assert.deepEqual(estimar({ done: 0, total: 100 }, 5000), { s: 0.75, known: false });
});

test('lo que queda, en palabras', () => {
  assert.deepEqual([9.99, 10, 11, 59, 60, 89, 90, 150].map(quedaTexto), ['Casi está', 'Quedan unos 10 s', 'Quedan unos 15 s', 'Quedan unos 60 s', 'Queda un minuto, más o menos', 'Queda un minuto, más o menos', 'Quedan unos 2 min', 'Quedan unos 3 min']);
});
