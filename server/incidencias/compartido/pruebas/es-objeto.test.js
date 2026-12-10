import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esObjeto } from '../es-objeto.js';

for (const [valor, es] of [[{}, true], [{ a: 1 }, true], [null, false], [[], false], ['texto', false], [7, false], [undefined, false], [true, false]]) {
  test(`${JSON.stringify(valor)} ${es ? 'es' : 'no es'} un objeto`, () => assert.equal(esObjeto(valor), es));
}
