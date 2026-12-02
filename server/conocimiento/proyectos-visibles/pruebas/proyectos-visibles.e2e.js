import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_E2E, QUIEN } from './constantes.js';

test('GET /api/access/projects da los proyectos que abren los tokens de quien llama', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN, { base: BASE_E2E });
  assert.deepEqual(await pedir('/access/projects', { token }), { status: 200, body: [{ id: 1, name: 'SGA' }] });
  assert.equal((await pedir('/access/projects', { token, metodo: 'POST', cuerpo: {} })).status, 404);
  assert.equal((await pedir('/access/otra', { token })).status, 404);
});
