import { test } from 'node:test';
import assert from 'node:assert/strict';
import { workMinutes } from '../horario-sisu.js';
import { D, H } from './constantes-calculo.js';

test('workMinutes: solo de lunes a viernes, de 7 a 22 h', () => {
  assert.equal(workMinutes(0, D, 1), 15 * H);
  assert.equal(workMinutes(6 * H, 8 * H, 1), H);
  assert.equal(workMinutes(21 * H, D + 8 * H, 1), 2 * H);
  assert.equal(workMinutes(22 * H, D + 7 * H, 1), 0);
  assert.equal(workMinutes(5 * D, 7 * D, 1), 0);
  assert.equal(workMinutes(4 * D + 20 * H, 7 * D + 8 * H, 1), 3 * H);
  assert.equal(workMinutes(0, 7 * D, 1), 5 * 15 * H);
  assert.equal(workMinutes(0, D, 6), 0);
  assert.equal(workMinutes(10 * H, 10 * H, 1), 0);
  assert.equal(workMinutes(10 * H, 9 * H, 1), 0);
});

test('workMinutes: lo de antes de las 7 de un día laborable no cuenta', () => {
  assert.equal(workMinutes(0, 5 * H, 4), 0);
});
