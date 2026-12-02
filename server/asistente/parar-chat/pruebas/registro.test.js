import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { pararChat } from '../parar-chat.js';

test('si Copilot no para, se avisa en el registro', async (t) => {
  const { mock: aviso } = t.mock.method(console, 'warn', () => {});
  await pararChat(chatFalso({ pedir: async () => { throw new Error('no puede'); } }));
  assert.deepEqual(aviso.calls.map(({ arguments: dicho }) => dicho), [['[sia] Copilot no ha parado: no puede']]);
});
