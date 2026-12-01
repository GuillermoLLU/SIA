import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { GESTOR } from '../../compartido/pruebas/constantes.js';

test('GET /api/users da el equipo a quien lo gestiona; sin la vista Personas, 403', E2E, async (t) => {
  const [gestor, otro] = await Promise.all([abrirBridge(t, GESTOR), abrirBridge(t, { ...GESTOR, views: ['issues'] })]);
  const { status, body } = await gestor.pedir('/users', { token: gestor.token });
  assert.equal(status, 200);
  assert.deepEqual(body.users.map(({ id, email, name, active }) => ({ id, email, name, active })), [{ id: GESTOR.id, email: GESTOR.email, name: GESTOR.name, active: true }]);
  assert.deepEqual(await otro.pedir('/users', { token: otro.token }), { status: 403, body: { error: 'No tienes acceso a esto.' } });
});

test('lo de /api/users que no es de ninguna feature de personas ni de roles da 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, GESTOR);
  for (const [ruta, metodo] of [[`/users/${GESTOR.id}`, 'GET'], ['/users', 'PATCH'], ['/users/x', 'POST'], ['/users/roles/x/y', 'GET']]) {
    assert.deepEqual(await pedir(ruta, { token, metodo }), { status: 404, body: { error: 'no encontrado' } });
  }
});
