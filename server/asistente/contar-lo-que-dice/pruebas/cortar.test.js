import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cortar } from '../cortar.js';

for (const [texto, tope, cortado] of [
  ['', 3, ''],
  ['ab', 3, 'ab'],
  ['abc', 3, 'abc'],
  ['abcd', 3, 'abc…'],
  ['😀😀😀', 3, '😀😀😀'],
  ['😀😀😀😀', 3, '😀😀😀…'],
  ['a😀😀', 2, 'a😀…'],
  ['abc', 0, '…'],
  ['', 0, ''],
]) {
  test(`«${texto}» con tope ${tope} queda «${cortado}»`, () => assert.equal(cortar(texto, tope), cortado));
}
