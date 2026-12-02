import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('un fallo cualquiera deja su motivo en la conversación', E2E, async (t) => {
  const { hasta, hastaPieza, decirGuion } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decirGuion([['session.error', { message: 'Sin cupo' }]]);
  assert.equal((await hastaPieza(({ kind }) => kind === 'text')).text, '⚠️ No se pudo completar: Sin cupo');
});

test('un fallo de la sesión deja la tarjeta, y dice que en el equipo sí la hay', E2E, async (t) => {
  const { hasta, hastaPieza, decirGuion } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decirGuion([['session.error', { message: 'Not logged in · Please run /login' }]]);
  assert.equal((await hastaPieza(({ kind }) => kind === 'auth')).detail, 'Not logged in');
  assert.equal((await hastaPieza(({ kind }) => kind === 'auth-state')).state, 'logged');
});
