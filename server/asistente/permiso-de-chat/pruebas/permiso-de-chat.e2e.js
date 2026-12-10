import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirSocket } from '../../compartido/pruebas/ayudantes-e2e-chat.js';
import { SOLO_ISSUES } from './constantes.js';

test('sin la vista Chat no se abre el Chat', E2E, async (t) => {
  const { mandar, hasta, contado } = await abrirSocket(t, undefined, { usuario: SOLO_ISSUES });
  mandar({ type: 'start', prompt: 'hola' });
  assert.equal((await hasta(({ type }) => type === 'error')).message, 'No tienes el Chat.');
  assert.equal(contado.some(({ type }) => type === 'starting'), false);
});
