import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseExigida } from '../base-exigida.js';
import { SIN } from './constantes.js';

for (const parte of ['links', 'skills', 'nada', undefined]) {
  test(`sin base en uso, lo que la necesita se rechaza con su motivo: ${parte}`, () => {
    assert.deepEqual(baseExigida(null, parte), SIN);
  });
}

test('sin base en uso, la versión sigue', () => {
  assert.equal(baseExigida(null, 'version'), null);
});

for (const parte of ['links', 'version']) {
  test(`con base en uso todo sigue: ${parte}`, () => {
    assert.equal(baseExigida({ id: 'p-1' }, parte), null);
  });
}
