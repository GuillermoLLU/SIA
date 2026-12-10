import { test } from 'node:test';
import assert from 'node:assert/strict';
import { linea } from '../lineas.js';
import { leer } from './ayudantes.js';

test('un mensaje va en una línea', () => assert.equal(linea({ id: 1, method: 'ñ' }), '{"jsonrpc":"2.0","id":1,"method":"ñ"}\n'));

for (const [caso, trozos, ids] of [
  ['nada', [''], []],
  ['uno', [linea({ id: 1 })], [1]],
  ['dos en un trozo', [linea({ id: 1 }) + linea({ id: 2 })], [1, 2]],
  ['uno partido', ['{"i', 'd":1}', '\n'], [1]],
  ['uno y medio', ['{"id":1}\n{"id"', ':2}\n'], [1, 2]],
  ['uno sin acabar', ['{"id":1}'], []],
  ['una línea que no es JSON', ['hola\n{"id":1}\n'], [1]],
  ['una línea vacía', ['\n{"id":1}\n'], [1]],
  ['un null', ['null\n{"id":1}\n'], [1]],
]) {
  test(`lee ${caso}`, () => assert.deepEqual(leer(trozos).map(({ id }) => id), ids));
}
