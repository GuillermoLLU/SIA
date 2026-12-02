import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirSocket } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('pedirlo dos veces seguidas abre uno solo', E2E, async (t) => {
  const { mandar, hasta, contado } = await abrirSocket(t);
  for (const prompt of ['uno', 'dos']) mandar({ type: 'start', prompt });
  await hasta(({ type }) => type === 'started');
  assert.equal(contado.filter(({ type }) => type === 'starting').length, 1);
});
