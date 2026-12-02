import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sendOn } from '../protocol.js';
import { SIN_ABRIR } from './constantes.js';

test('por un socket abierto se manda, una vez, y se dice que sí', () => {
  const mandado = [];
  assert.equal(sendOn({ readyState: WebSocket.OPEN, send: (texto) => mandado.push(texto) }, { type: 'say', text: 'hola 😀' }), true);
  assert.deepEqual(mandado, ['{"type":"say","text":"hola 😀"}']);
});

for (const [cual, ws] of SIN_ABRIR) {
  test(`por uno ${cual} no se manda, y se dice que no`, () => assert.equal(sendOn(ws, { type: 'stop' }), false));
}
