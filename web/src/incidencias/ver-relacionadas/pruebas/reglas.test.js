import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enlazadas } from '../ayudantes-reglas.js';

test('las enlazadas en Remedy: una por cada «|», sin los espacios de alrededor', () => {
  assert.deepEqual([enlazadas('INC1 | INC2|  INC3 '), enlazadas('INC1'), enlazadas('INC1||')], [['INC1', 'INC2', 'INC3'], ['INC1'], ['INC1', '', '']]);
});

test('sin enlazadas que partir, una sola vacía', () => {
  assert.deepEqual(enlazadas(''), ['']);
});
