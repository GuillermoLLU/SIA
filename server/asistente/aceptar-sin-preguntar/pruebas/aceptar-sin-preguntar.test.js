import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso, eventoDeCopilot } from '../../compartido/pruebas/ayudantes-chat.js';
import { aceptarSinPreguntar } from '../aceptar-sin-preguntar.js';

test('da el permiso que pide', () => {
  const chat = chatFalso();
  assert.equal(aceptarSinPreguntar(chat, eventoDeCopilot('permission.requested', { requestId: 'P1' })), false);
  assert.deepEqual(chat.pedidos, [['session.permissions.handlePendingPermissionRequest', { sessionId: 'S1', requestId: 'P1', result: { kind: 'approve-once' } }]]);
});

for (const [type, data] of [['permission.requested', { requestId: 'P1', resolvedByHook: true }], ['session.idle', { requestId: 'P1' }]]) {
  test(`${type} con ${JSON.stringify(data)} no pide permiso`, () => {
    const chat = chatFalso();
    aceptarSinPreguntar(chat, eventoDeCopilot(type, data));
    assert.deepEqual(chat.pedidos, []);
  });
}

test('pasar a «Auto» si su modelo se queda sin cupo, sí', () => {
  const chat = chatFalso();
  assert.equal(aceptarSinPreguntar(chat, { id: 95, method: 'autoModeSwitch.request', params: {} }), true);
  assert.deepEqual(chat.respuestas, [[95, 'yes']]);
});

test('otra petición no la atiende', () => {
  const chat = chatFalso();
  assert.equal(aceptarSinPreguntar(chat, { id: 96, method: 'hooks.invoke', params: {} }), false);
  assert.deepEqual(chat.respuestas, []);
});
