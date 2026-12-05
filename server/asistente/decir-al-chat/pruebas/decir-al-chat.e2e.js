import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';
import { PREGUNTA_ABIERTA } from './constantes.js';

test('con una pregunta abierta, lo escrito es su respuesta', E2E, async (t) => {
  const { hasta, hastaPieza, hastaCopilot, recibido, decir, decirGuion } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decirGuion(PREGUNTA_ABIERTA);
  await hasta(({ type }) => type === 'ask');
  decir('el morado');
  assert.deepEqual((await hastaCopilot(({ id, method }) => id === 70 && !method)).result, { answer: 'el morado', wasFreeform: true });
  assert.equal((await hastaPieza(({ kind }) => kind === 'user')).text, 'el morado');
  assert.equal(recibido().filter(({ method }) => method === 'session.send').length, 1);
});
