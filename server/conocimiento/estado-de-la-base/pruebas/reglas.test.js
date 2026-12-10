import { test } from 'node:test';
import assert from 'node:assert/strict';
import { claveDe, estadoDe, vigente } from '../ayudantes.js';
import { ESTADO } from './constantes.js';

test('la clave distingue la base y la clave de poder', () => {
  assert.equal(new Set([claveDe({ id: 'a', powerKey: 'b' }), claveDe({ id: 'a', powerKey: '' }), claveDe({ id: 'b', powerKey: 'b' }), claveDe({ id: 'ab', powerKey: '' })]).size, 4);
});

for (const [guardado, ahora, vale] of [[undefined, 0, false], [{ cuando: 1000 }, 1000, true], [{ cuando: 1000 }, 15_999, true], [{ cuando: 1000 }, 16_000, false], [{ cuando: 1000 }, 90_000, false]]) {
  test(`vale quince segundos: ${JSON.stringify(guardado)} a las ${ahora}, ${vale}`, () => {
    assert.equal(vigente(guardado, ahora), vale);
  });
}

for (const [respuesta, estado] of [
  [{ data: ESTADO, error: null }, ESTADO],
  [{ data: {}, error: null }, {}],
  [{ data: ESTADO, error: { message: 'no' } }, null],
  [{ data: null, error: null }, null],
  [{ data: 'texto', error: null }, null],
  [{ data: 5, error: null }, null],
  [{ data: undefined, error: null }, null],
]) {
  test(`el estado es el objeto que da la base sin error: ${JSON.stringify(respuesta)}`, () => {
    assert.deepEqual(estadoDe(respuesta), estado);
  });
}
