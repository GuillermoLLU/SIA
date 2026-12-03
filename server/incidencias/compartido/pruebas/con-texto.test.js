import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conTexto } from '../con-texto.js';

for (const [valor, tiene] of [['x', true], [' x ', true], ['\n😀', true], ['', false], ['   ', false], [' \n\t ', false], [null, false], [undefined, false], [7, false], [['x'], false]]) {
  test(`${JSON.stringify(valor)} ${tiene ? 'tiene' : 'no tiene'} texto`, () => assert.equal(conTexto(valor), tiene));
}
