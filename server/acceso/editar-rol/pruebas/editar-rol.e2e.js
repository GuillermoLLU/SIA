import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { AGENTE, GESTOR } from '../../compartido/pruebas/constantes.js';

test('PUT /api/users/roles/:id cambia el rol en la base y pone las claves al día; con un id que no es de rol, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, GESTOR, { roles: [AGENTE] });
  assert.deepEqual(await pedir(`/users/roles/${AGENTE.id}`, { token, metodo: 'PUT', cuerpo: { name: 'Agente', views: ['issues', 'backlog'] } }), { status: 200, body: { ok: true } });
  assert.deepEqual((await pedir('/users/roles', { token })).body.roles, [{ id: AGENTE.id, name: 'Agente', views: ['issues', 'backlog'], rule: null }]);
  assert.deepEqual(await pedir('/users/roles/x', { token, metodo: 'PUT', cuerpo: { name: 'Agente', views: [] } }), { status: 404, body: { error: 'Ese rol no existe.' } });
});
