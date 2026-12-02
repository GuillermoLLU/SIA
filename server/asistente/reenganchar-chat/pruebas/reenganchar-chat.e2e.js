import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirSocket } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('otro socket se engancha al chat y el que lo tenía lo suelta', E2E, async (t) => {
  const { mandar, hasta, cerrado, otro } = await abrirSocket(t);
  mandar({ type: 'start' });
  const { sessionId } = await hasta(({ type }) => type === 'started');
  const segundo = await otro();
  segundo.mandar({ type: 'attach', sessionId });
  await segundo.hasta(({ type }) => type === 'meta');
  const [{ code }] = await cerrado;
  assert.equal(code, 4409);
});
