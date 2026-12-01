import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { GESTOR } from '../../compartido/pruebas/constantes.js';

test('PUT /api/users/:id cambia a una persona en la base; con un id que no es de persona, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, GESTOR);
  const { body: { user } } = await pedir('/users', { token, metodo: 'POST', cuerpo: { email: 'ana@sia.test', name: 'Ana', password: 'clave-de-prueba' } });
  assert.deepEqual(await pedir(`/users/${user.id}`, { token, metodo: 'PUT', cuerpo: { name: ' Ana B ', active: false, password: 'otra-clave' } }), { status: 200, body: { ok: true } });
  const ana = (await pedir('/users', { token })).body.users.find(({ id }) => id === user.id);
  assert.deepEqual([ana.name, ana.active], ['Ana B', false]);
  assert.deepEqual(await pedir('/users/x', { token, metodo: 'PUT', cuerpo: { name: 'Ana' } }), { status: 404, body: { error: 'Ese usuario no existe.' } });
});
