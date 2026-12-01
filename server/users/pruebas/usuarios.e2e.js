import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../shared/pruebas/constantes.js';
import { GESTORA } from './constantes.js';

test('GET /api/users da las personas de la base a quien gestiona el equipo; un id que no es de persona, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, GESTORA);
  assert.deepEqual(await pedir('/users', { token }), {
    status: 200,
    body: { users: [{ ...GESTORA, role_id: null, role_name: null, rule_id: null, active: true, last_sign_in_at: null, created_at: null, knowledge: [] }] },
  });
  assert.deepEqual(await pedir('/users/x', { token }), { status: 404, body: { error: 'Ese usuario no existe.' } });
});
