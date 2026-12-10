import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { QUIEN } from './constantes.js';

test('GET /api/version responde sin base en uso, sin aviso; POST, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN);
  const [{ status, body }, otro] = await Promise.all([pedir('/version', { token }), pedir('/version', { token, metodo: 'POST' })]);
  assert.deepEqual([status, body.latest, body.updateAvailable, otro.status], [200, null, false, 404]);
});
