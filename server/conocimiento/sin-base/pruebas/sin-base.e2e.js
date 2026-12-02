import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { QUIEN, SIN } from './constantes.js';

test('sin base en uso, lo que la necesita responde 503 con su motivo, y la versión responde igual', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN);
  assert.deepEqual(await pedir('/links', { token }), SIN);
  assert.equal((await pedir('/version', { token })).status, 200);
});
