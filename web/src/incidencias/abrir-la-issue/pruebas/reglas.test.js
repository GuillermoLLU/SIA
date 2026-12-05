import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esMia } from '../ayudantes-reglas.js';
import { issue } from './ayudantes-puras.js';
import { MESA } from './constantes.js';

test('es tuya si alguien la cogió en SIA y está en tu mesa como cogida por ti', () => {
  assert.equal(esMia(issue(), MESA), true);
});

test('no es tuya si nadie la cogió en SIA, si está en tu mesa sin cogerla tú, si no está en tu mesa o si aún no hay mesa', () => {
  assert.deepEqual([esMia(issue({ claimedBy: null }), MESA), esMia(issue({ id: 'INC2' }), MESA), esMia(issue({ id: 'INC3' }), MESA), esMia(issue(), { desk: [] }), esMia(issue(), null), esMia(issue(), undefined)], [false, false, false, false, false, false]);
});
