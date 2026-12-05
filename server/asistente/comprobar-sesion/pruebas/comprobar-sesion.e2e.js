import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('si Copilot sigue sin sesión, lo dice', E2E, async (t) => {
  const { pedir, mandar, hasta } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  await pedir('/logout', 'POST');
  mandar({ type: 'auth-check' });
  assert.deepEqual(await hasta(({ type }) => type === 'auth-check'), { type: 'auth-check', ok: false });
});
