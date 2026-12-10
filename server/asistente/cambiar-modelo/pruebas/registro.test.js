import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { cambiarModelo } from '../cambiar-modelo.js';
import { MODELOS } from './constantes.js';

test('si Copilot no puede, se avisa en el registro', async (t) => {
  const { mock: aviso } = t.mock.method(console, 'warn', () => {});
  const chat = chatFalso({ modelos: MODELOS, pedir: async () => { throw new Error('no\npuede'); } });
  cambiarModelo(chat, '/model sol');
  await t.waitFor(() => assert.deepEqual(aviso.calls.map(({ arguments: dicho }) => dicho), [['[sia] Copilot no ha hecho session.model.switchTo: no puede']]));
});
