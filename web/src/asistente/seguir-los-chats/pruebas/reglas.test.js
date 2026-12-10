import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listaDe, tocaRepasar } from '../ayudantes-reglas.js';

for (const [texto, lista] of [
  ['{"type":"sessions","sessions":[{"id":"s1"}]}', [{ id: 's1' }]],
  ['{"type":"hello","sessions":[]}', []],
  ['{"type":"otro","sessions":[{"id":"s1"}]}', null],
  ['{"type":"aaa","sessions":[{"id":"s1"}]}', null],
  ['{"type":"zzz","sessions":[{"id":"s1"}]}', null],
  ['null', null],
  ['no es JSON', null],
  ['', null],
]) {
  test(`de ${JSON.stringify(texto)} sale ${JSON.stringify(lista)}`, () => assert.deepEqual(listaDe(texto), lista));
}

for (const [antes, ahora, si] of [[0, 10_000, true], [0, 9999, false], [5000, 15_000, true], [5000, 14_999, false], [5000, 5000, false], [0, 1_700_000_000_000, true]]) {
  test(`de ${antes} a ${ahora} ${si ? 'toca' : 'no toca'} repasar`, () => assert.equal(tocaRepasar(antes, ahora), si));
}
