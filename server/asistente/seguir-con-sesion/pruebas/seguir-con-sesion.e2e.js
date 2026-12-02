import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('al comprobar que la sesión ha vuelto, la tarjeta dice que se puede seguir', E2E, async (t) => {
  const { hasta, hastaPieza, decirGuion, mandar } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decirGuion([['session.error', { message: 'not logged in' }]]);
  const { id } = await hastaPieza(({ kind }) => kind === 'auth');
  mandar({ type: 'auth-check' });
  assert.equal((await hastaPieza(({ state }) => state === 'ready')).id, id);
});
