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

test('un modelo o un esfuerzo que no hay se rechaza con su motivo', E2E, async (t) => {
  const { contado, hasta, decir } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decir('/model noexiste');
  decir('/effort jaja');
  await hasta(({ message }) => message === 'El modelo de este chat no admite ese esfuerzo.');
  assert.deepEqual(contado.filter(({ type }) => type === 'notice').map(({ title, message }) => [title, message]), [['No se ha cambiado', 'Ese modelo no está en tu cuenta de Copilot.'], ['No se ha cambiado', 'El modelo de este chat no admite ese esfuerzo.']]);
});
