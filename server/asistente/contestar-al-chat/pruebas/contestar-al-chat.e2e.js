import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';
import { PLANTEADOS } from './constantes.js';

test('la opción elegida y el plan aprobado llegan a Copilot, una vez', E2E, async (t) => {
  const { hasta, hastaCopilot, recibido, decirGuion, mandar } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decirGuion(PLANTEADOS);
  const { requestId: pregunta } = await hasta(({ name }) => name === 'AskUserQuestion');
  const { requestId: plan } = await hasta(({ name }) => name === 'ExitPlanMode');
  for (const veces of [1, 2]) mandar({ type: 'answer', requestId: pregunta, answers: { '¿Color?': `Rojo ${veces}` } });
  mandar({ type: 'answer', requestId: plan, allow: true });
  assert.deepEqual((await hastaCopilot(({ id, method }) => id === 71 && !method)).result, { approved: true, selectedAction: 'interactive' });
  assert.deepEqual(recibido().filter(({ id, method }) => id === 70 && !method).map(({ result }) => result), [{ answer: 'Rojo 1', wasFreeform: false }]);
});
