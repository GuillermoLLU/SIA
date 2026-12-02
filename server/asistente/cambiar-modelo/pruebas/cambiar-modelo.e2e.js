import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('cambiar de modelo y de esfuerzo llega a Copilot y a la persona, sin gastar un turno', E2E, async (t) => {
  const { hasta, hastaCopilot, recibido, decir } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decir('/model sol');
  decir('/effort high');
  assert.deepEqual((await hastaCopilot(({ params }) => params?.modelId === 'sol')).method, 'session.model.switchTo');
  assert.deepEqual((await hastaCopilot(({ method }) => method === 'session.model.setReasoningEffort')).params.reasoningEffort, 'high');
  await hasta(({ type, model, effort }) => type === 'meta' && model === 'sol' && effort === 'high');
  assert.equal(recibido().some(({ method }) => method === 'session.send'), false);
});
