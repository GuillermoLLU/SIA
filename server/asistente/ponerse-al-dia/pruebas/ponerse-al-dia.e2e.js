import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('quien se engancha después recibe lo que lleva el chat y lo que pregunta', E2E, async (t) => {
  const { hasta, hastaPieza, decirGuion, otro } = await abrirChat(t);
  const { sessionId } = await hasta(({ type }) => type === 'started');
  decirGuion([['assistant.message', { messageId: 'm1', content: 'Hola.' }], { id: 70, method: 'exitPlanMode.request', params: { planContent: '# Plan' } }]);
  await hasta(({ type }) => type === 'ask');
  await hastaPieza(({ kind }) => kind === 'text');
  const segundo = await otro();
  segundo.mandar({ type: 'attach', sessionId });
  assert.equal((await segundo.hasta(({ type }) => type === 'ask')).input.plan, '# Plan');
  assert.deepEqual((await segundo.hasta(({ reset }) => reset)).items.map(({ kind }) => kind), ['text', 'tool']);
});
