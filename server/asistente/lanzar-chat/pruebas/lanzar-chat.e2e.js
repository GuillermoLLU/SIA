import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirSocket } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('está en la lista desde que arranca, y con su modelo al estar listo', E2E, async (t) => {
  const { mandar, hasta } = await abrirSocket(t);
  mandar({ type: 'start', knowledge: 'demand' });
  const { sessionId } = await hasta(({ type }) => type === 'starting');
  assert.deepEqual((await hasta(({ type, sessions }) => type === 'sessions' && sessions[0]?.starting)).sessions, [{ id: sessionId, knowledge: 'demand', starting: true, attached: true }]);
  const [{ model, starting }] = (await hasta(({ type, sessions }) => type === 'sessions' && sessions[0]?.model)).sessions;
  assert.deepEqual([model, starting], ['auto', false]);
});
