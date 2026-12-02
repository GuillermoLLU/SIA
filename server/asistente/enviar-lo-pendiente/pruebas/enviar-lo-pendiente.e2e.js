import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';
import { PREGUNTA_CERRADA } from './constantes.js';

test('lo escrito mientras pregunta llega a Copilot cuando para, junto y una vez', E2E, async (t) => {
  const { hasta, hastaCopilot, recibido, decir, decirGuion } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decirGuion(PREGUNTA_CERRADA);
  await hasta(({ type }) => type === 'ask');
  decir('mejor verde');
  decir('y en una frase');
  await hastaCopilot(({ params }) => params?.prompt === 'mejor verde\ny en una frase');
  assert.equal(recibido().filter(({ method }) => method === 'session.send').length, 2);
});
