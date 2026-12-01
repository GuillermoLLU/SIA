import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../compartido/pruebas/ayudantes-e2e.js';
import { AGENTE, E2E, GESTOR } from '../../compartido/pruebas/constantes.js';

test('DELETE /api/users/roles/:id borra el rol de la base; con un id que no es de rol, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, GESTOR, { roles: [AGENTE] });
  assert.deepEqual(await pedir(`/users/roles/${AGENTE.id}`, { token, metodo: 'DELETE' }), { status: 200, body: { ok: true } });
  assert.deepEqual((await pedir('/users/roles', { token })).body.roles, []);
  assert.deepEqual(await pedir('/users/roles/x', { token, metodo: 'DELETE' }), { status: 404, body: { error: 'Ese rol no existe.' } });
});
