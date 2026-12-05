import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leer } from '../ayudantes.js';

for (const [texto, leido] of [['{"type":"say","text":"hola"}', { type: 'say', text: 'hola' }], ['{}', {}], ['{', {}], ['', {}], ['null', {}], ['[]', []]]) {
  test(`de «${texto}» lee ${JSON.stringify(leido)}`, () => assert.deepEqual(leer(Buffer.from(texto)), leido));
}

for (const texto of ['7', '"texto"', 'true']) {
  test(`«${texto}» no trae ningún tipo`, () => assert.equal(leer(Buffer.from(texto)).type, undefined));
}
