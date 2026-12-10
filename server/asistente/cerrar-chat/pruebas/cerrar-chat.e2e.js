import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirSocket } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('al cerrarlo sale de la lista y Copilot se cierra', E2E, async (t) => {
  const { mandar, hasta, otro } = await abrirSocket(t);
  mandar({ type: 'start' });
  const { sessionId } = await hasta(({ type }) => type === 'started');
  const segundo = await otro();
  await segundo.hasta(({ type, sessions }) => type === 'hello' && sessions.length === 1);
  segundo.mandar({ type: 'kill', sessionId });
  await segundo.hasta(({ type, sessions }) => type === 'sessions' && sessions.length === 0);
  assert.deepEqual(await hasta(({ type }) => type === 'exit'), { type: 'exit' });
});
