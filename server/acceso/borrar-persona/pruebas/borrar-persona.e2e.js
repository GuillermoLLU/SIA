import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { GESTOR } from '../../compartido/pruebas/constantes.js';

test('DELETE /api/users/:id borra a la persona, que deja de salir en el equipo; con un id que no es de persona, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, GESTOR);
  const { body: { user } } = await pedir('/users', { token, metodo: 'POST', cuerpo: { email: 'ana@sia.test', name: 'Ana', password: 'clave-de-prueba' } });
  assert.deepEqual(await pedir(`/users/${user.id}`, { token, metodo: 'DELETE' }), { status: 200, body: { ok: true } });
  assert.equal((await pedir('/users', { token })).body.users.some(({ id }) => id === user.id), false);
  assert.deepEqual(await pedir('/users/x', { token, metodo: 'DELETE' }), { status: 404, body: { error: 'Ese usuario no existe.' } });
});
