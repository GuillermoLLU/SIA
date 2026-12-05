import { test } from 'node:test';
import assert from 'node:assert/strict';
import { porcentaje, quedaTexto, supuesto } from '../ayudantes-avance.js';

test('lo que le queda a una fase sin cifras: lo que suele tardar menos lo que lleva, nunca menos del 15 %', () => {
  assert.deepEqual([supuesto(5, 0), supuesto(5, 3000), supuesto(5, 10000), supuesto(40, 34000)], [5, 2, 0.75, 6]);
});

test('el porcentaje es lo que lleva frente a lo que lleva más lo que queda, redondeado hacia abajo', () => {
  assert.deepEqual([porcentaje(0, 5), porcentaje(2000, 18), porcentaje(3000, 18)], [0, 10, 14]);
});

test('el porcentaje nunca llega a 100 mientras trabaja', () => {
  assert.deepEqual([porcentaje(5000, 0), porcentaje(1e9, 1)], [99, 99]);
});

test('lo que queda, en palabras: casi, segundos de cinco en cinco, un minuto o varios', () => {
  assert.deepEqual([9.99, 10, 11, 59, 60, 89, 90, 150].map(quedaTexto), ['Casi está', 'Quedan unos 10 s', 'Quedan unos 15 s', 'Quedan unos 60 s', 'Queda un minuto, más o menos', 'Queda un minuto, más o menos', 'Quedan unos 2 min', 'Quedan unos 3 min']);
});
