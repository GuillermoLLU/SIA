import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirSocket } from '../../compartido/pruebas/ayudantes-e2e-chat.js';
import { ponerFoto } from './ayudantes.js';
import { QUIEN_RESUELVE } from './constantes.js';

test('el chat de una issue empieza con sus datos, y es uno por issue', E2E, async (t) => {
  const { mandar, hasta, hastaCopilot, otro } = await abrirSocket(t, undefined, { usuario: QUIEN_RESUELVE, preparar: ponerFoto });
  mandar({ type: 'start', issue: 'INC1' });
  const { params } = await hastaCopilot(({ method }) => method === 'session.send');
  assert.deepEqual([params.displayPrompt, params.prompt.includes('- Título: PDA sin red')], ['Vamos a trabajar la incidencia INC1: PDA sin red', true]);
  const { sessionId } = await hasta(({ type }) => type === 'started');
  const segundo = await otro();
  segundo.mandar({ type: 'start', issue: 'INC1' });
  assert.equal((await segundo.hasta(({ type }) => type === 'started')).sessionId, sessionId);
});

test('una que no está en la foto no se abre', E2E, async (t) => {
  const { mandar, hasta } = await abrirSocket(t, undefined, { usuario: QUIEN_RESUELVE, preparar: ponerFoto });
  mandar({ type: 'start', issue: 'INC9' });
  assert.equal((await hasta(({ type }) => type === 'error')).message, 'Esa incidencia ya no está en la foto.');
});
