import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('al entrar en Copilot, el chat que esperaba la sesión puede seguir', E2E, async (t) => {
  const { pedir, autorizar, hasta, hastaPieza, decirGuion } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  await pedir('/logout', 'POST');
  decirGuion([['session.error', { message: 'not logged in' }]]);
  const { id } = await hastaPieza(({ kind }) => kind === 'auth');
  await pedir('/login', 'POST');
  autorizar();
  assert.equal((await hastaPieza(({ state }) => state === 'ready')).id, id);
});
