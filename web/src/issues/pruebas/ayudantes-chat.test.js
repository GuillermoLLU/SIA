import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enviar } from '../ayudantes-chat.js';
import { SIN_CONEXION } from '../constantes-chat.js';
import { SIN_ABRIR } from './constantes.js';

test('lo que se puede enviar se envía sin avisar', () => {
  const mandado = [];
  const avisos = [];
  const enviado = enviar({ readyState: WebSocket.OPEN, send: (texto) => mandado.push(texto) }, { type: 'stop' }, { alert: (...aviso) => avisos.push(aviso) });
  assert.deepEqual([enviado, mandado, avisos], [true, ['{"type":"stop"}'], []]);
});

for (const [cual, ws] of SIN_ABRIR) {
  test(`por un socket ${cual} no se envía y se avisa`, () => {
    const avisos = [];
    const enviado = enviar(ws, { type: 'stop' }, { alert: (...aviso) => avisos.push(aviso) });
    assert.deepEqual([enviado, avisos], [false, [SIN_CONEXION]]);
  });
}
