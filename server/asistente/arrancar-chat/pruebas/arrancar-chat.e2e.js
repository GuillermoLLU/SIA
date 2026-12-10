import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('al abrir un chat, Copilot crea su sesión y la persona recibe con qué modelo va y cuáles hay', E2E, async (t) => {
  const { hasta, recibido } = await abrirChat(t);
  const { model, models } = await hasta(({ type }) => type === 'meta');
  assert.deepEqual([model, models.map(({ id }) => id)], ['auto', ['auto', 'sol']]);
  const { params } = recibido().find(({ method }) => method === 'session.create');
  assert.deepEqual([params.clientName, params.streaming, params.workingDirectory.endsWith('/modes/auto')], ['sia', true, true]);
});

test('sin sesión de Copilot no se abre y se dice', E2E, async (t) => {
  const { hasta, recibido } = await abrirChat(t, null);
  const { auth, message } = await hasta(({ type }) => type === 'error');
  assert.deepEqual([auth, message.startsWith('Copilot no tiene sesión iniciada.')], ['copilot', true]);
  assert.equal(recibido().some(({ method }) => method === 'session.create'), false);
});
