import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearPonerAlDiaSkills } from '../poner-al-dia-skills.js';
import { AHORA, BASE } from './constantes.js';

for (const [cuando, hace, veces] of [['nunca', null, 1], ['hace más de un minuto', 60_001, 1], ['hace un minuto', 60_000, 0]]) {
  test(`si se bajaron ${cuando}, las baja ${veces} veces`, (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: AHORA });
    const bajadas = [];
    crearPonerAlDiaSkills((base) => bajadas.push(base), new Map(hace === null ? [] : [[BASE.id, AHORA - hace]]))(BASE);
    assert.deepEqual(bajadas, Array(veces).fill(BASE));
  });
}

test('la última de otra base no cuenta', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: AHORA });
  const bajadas = [];
  crearPonerAlDiaSkills((base) => bajadas.push(base), new Map([['p-2', AHORA]]))(BASE);
  assert.deepEqual(bajadas, [BASE]);
});

test('sin base no baja nada', () => {
  const bajadas = [];
  crearPonerAlDiaSkills((base) => bajadas.push(base), new Map())(null);
  assert.deepEqual(bajadas, []);
});
