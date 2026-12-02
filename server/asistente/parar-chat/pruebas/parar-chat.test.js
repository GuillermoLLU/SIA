import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { pararChat } from '../parar-chat.js';

test('aborta el turno', async () => {
  const chat = chatFalso();
  await pararChat(chat);
  assert.deepEqual([chat.pedidos, chat.mandado], [[['session.abort', { sessionId: 'S1' }]], []]);
});

test('lo que preguntaba se descarta', async () => {
  const chat = chatFalso({ preguntas: new Map([['u:R1', { requestId: 'u:R1', rpcId: 70, toolUseId: 'q1' }], ['p:9', { requestId: 'p:9', rpcId: 9, toolUseId: 'plan-9', plan: true }]]) });
  await pararChat(chat);
  assert.deepEqual(chat.respuestas, [[70, 'La persona ha descartado la pregunta.'], [9, { approved: false }]]);
  assert.deepEqual(chat.piezas, [{ kind: 'result', id: 'q1', text: '[Request interrupted by user]', error: false }, { kind: 'result', id: 'plan-9', text: 'The plan was rejected by the user.', error: false }]);
  assert.deepEqual(chat.mandado.filter(({ type }) => type === 'ask-off'), [{ type: 'ask-off', requestId: 'u:R1' }, { type: 'ask-off', requestId: 'p:9' }]);
  assert.equal(chat.preguntas.size, 0);
});
