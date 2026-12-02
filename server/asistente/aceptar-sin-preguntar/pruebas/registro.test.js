import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso, eventoDeCopilot } from '../../compartido/pruebas/ayudantes-chat.js';
import { aceptarSinPreguntar } from '../aceptar-sin-preguntar.js';

test('si Copilot no lo toma, se avisa en el registro', async (t) => {
  const { mock: aviso } = t.mock.method(console, 'warn', () => {});
  aceptarSinPreguntar(chatFalso({ pedir: async () => { throw new Error('tarde'); } }), eventoDeCopilot('permission.requested', { requestId: 'P1' }));
  await t.waitFor(() => assert.deepEqual(aviso.calls.map(({ arguments: dicho }) => dicho), [['[sia] Copilot no ha tomado un permiso: tarde']]));
});
