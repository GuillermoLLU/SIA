import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';
import { PREGUNTA } from './constantes.js';

test('parar aborta el turno y descarta lo que preguntaba', E2E, async (t) => {
  const { hasta, hastaPieza, hastaCopilot, decirGuion, mandar } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decirGuion(PREGUNTA);
  const { requestId } = await hasta(({ type }) => type === 'ask');
  mandar({ type: 'stop' });
  await hastaCopilot(({ method }) => method === 'session.abort');
  await hasta((mensaje) => mensaje.type === 'ask-off' && mensaje.requestId === requestId);
  assert.equal((await hastaPieza(({ kind }) => kind === 'result')).text, '[Request interrupted by user]');
  assert.deepEqual((await hastaCopilot(({ id, method }) => id === 70 && !method)).error, { code: -32000, message: 'La persona ha descartado la pregunta.' });
});
