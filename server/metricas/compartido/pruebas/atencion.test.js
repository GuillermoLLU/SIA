import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstAttention } from '../ayudantes-issue-de-remedy.js';
import { afterAttention } from '../ayudantes-informe.js';

test('la primera atención: lo primero entre el paso a En curso y la nota [SITUACION INICIAL] (con o sin tilde)', () => {
  assert.equal(firstAttention(300, [], 1000), 300);
  assert.equal(firstAttention(300, [[1100, '[SITUACION INICIAL] no imprime']], 1000), 100);
  assert.equal(firstAttention(50, [[1100, '[SITUACIÓN INICIAL]\nno imprime']], 1000), 50);
  assert.equal(firstAttention(-1, [[1200, '  [situación inicial] x']], 1000), 200);
  assert.equal(firstAttention(-1, [[900, '[SITUACION INICIAL] de antes']], 1000), -1);
  assert.equal(firstAttention(-1, [[1100, 'nota con [SITUACION INICIAL] en medio']], 1000), -1);
  assert.equal(firstAttention(-1, [], 1000), -1);
});

test('tras la primera atención, lo de Pendiente de proveedor y de cliente; lo de antes, no (es del Tatt)', () => {
  const spans = [[0, 100, 'queue'], [100, 200, 'client'], [200, 300, 'work'], [300, 500, 'vendor'], [500, 600, 'client']];

  assert.deepEqual(afterAttention(spans, 150, 1), { aPv: 200, aPc: 150, aPvw: 80, aPcw: 100 });
  assert.deepEqual(afterAttention(spans, Infinity, 1), { aPv: 0, aPc: 0, aPvw: 0, aPcw: 0 });
  assert.deepEqual(afterAttention([[420, 600, 'vendor']], 0, 1), { aPv: 180, aPc: 0, aPvw: 180, aPcw: 0 });
});

test('la primera atención a la hora de apertura es cero: por el paso a En curso o por la nota', () => {
  assert.deepEqual([firstAttention(0, [], 100), firstAttention(-1, [[100, '[SITUACION INICIAL] revisado']], 100)], [0, 0]);
});
