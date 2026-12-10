import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';
import { PLANTEADOS } from './constantes.js';

test('lo que pregunta y el plan que propone llegan a la persona', E2E, async (t) => {
  const { hasta, decirGuion } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decirGuion(PLANTEADOS);
  const { toolUseId, input } = await hasta(({ name }) => name === 'AskUserQuestion');
  assert.deepEqual([toolUseId, input.questions[0].question, input.questions[0].options.map(({ label }) => label)], ['q1', '¿Color?', ['Rojo', 'Verde']]);
  assert.equal((await hasta(({ name }) => name === 'ExitPlanMode')).input.plan, '# Plan');
});
