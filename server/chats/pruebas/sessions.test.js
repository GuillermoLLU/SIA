import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstPrompt } from '../sessions.js';

for (const [escrito, pregunta] of [['¿Qué hace la PDA?', '¿Qué hace la PDA?'], ['  hola \n', 'hola'], ['a'.repeat(200_001), 'a'.repeat(200_001)], ['x', 'x'], ['', null], ['   ', null], [7, null], [null, null], [undefined, null], [['hola'], null]]) {
  test(`la primera pregunta de ${JSON.stringify(escrito)?.slice(0, 30)} (${escrito?.length})`, () => assert.equal(firstPrompt(escrito), pregunta));
}
