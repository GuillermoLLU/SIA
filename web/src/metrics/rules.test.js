import test from 'node:test';
import assert from 'node:assert/strict';
import { trendDelta, shadeSoft, isLate } from './rules.js';

test('variación de 90 días: nada con pocas incidencias; sube o baja desde un 10 %', () => {
  assert.equal(trendDelta({ now: 10, prev: 14 }), null);
  assert.deepEqual(trendDelta({ now: 20, prev: 10 }), { d: 1, dir: 'up' });
  assert.deepEqual(trendDelta({ now: 10, prev: 20 }), { d: -0.5, dir: 'down' });
  assert.deepEqual(trendDelta({ now: 21, prev: 20 }), { d: 0.05, dir: 'flat' });
  assert.deepEqual(trendDelta({ now: 20, prev: 0 }), { d: 1, dir: 'up' });
});

test('intensidad suavizada: 0 sin valor, el máximo 100 y lo pequeño, levantado', () => {
  assert.equal(shadeSoft(0, 10), 0);
  assert.equal(shadeSoft(10, 10), 100);
  assert.equal(shadeSoft(1, 10), 31);
});

test('fuera de plazo: abierta, sin pasar a En curso y pasado el SLA', () => {
  assert.equal(isLate(1, -1, 45, 60), true);
  assert.equal(isLate(1, -1, 45, 30), false);   // aún en plazo
  assert.equal(isLate(1, 10, 45, 60), false);   // ya empezó
  assert.equal(isLate(0, -1, 45, 60), false);   // cerrada
  assert.equal(isLate(1, -1, -1, 60), false);   // sin SLA
});
