import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { QUIEN } from './constantes.js';

test('GET /api/config da la configuración personal y la versión; DELETE, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN);
  const [leida, borrar] = await Promise.all([pedir('/config', { token }), pedir('/config', { token, metodo: 'DELETE' })]);
  assert.deepEqual([leida.status, leida.body.snowflake, typeof leida.body.version, borrar.status], [200, { user: '', role: 'R_SGA_USERS', warehouse: 'COMMON_USERS_WH' }, 'string', 404]);
});
