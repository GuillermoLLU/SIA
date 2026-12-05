import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leer } from '../ayudantes-reglas.js';

for (const [texto, mensaje] of [['{"type":"turn"}', { type: 'turn' }], ['{}', {}], ['null', {}], ['no es JSON', {}], ['', {}]]) {
  test(`de ${JSON.stringify(texto)} sale ${JSON.stringify(mensaje)}`, () => assert.deepEqual(leer(texto), mensaje));
}
