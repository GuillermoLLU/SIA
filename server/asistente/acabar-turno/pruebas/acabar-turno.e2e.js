import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('al acabar, el turno se cuenta una vez, aunque acabe mal', E2E, async (t) => {
  const { contado, hasta, hastaPieza, decirGuion } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decirGuion([['session.error', { message: 'Sin cupo' }], ['session.idle', {}], ['assistant.message', { messageId: 'm1', content: 'fin' }]]);
  await hastaPieza(({ id }) => id === 'm1');
  assert.deepEqual(contado.filter(({ type }) => type === 'turn'), [{ type: 'turn', error: true, text: 'Sin cupo' }]);
});
