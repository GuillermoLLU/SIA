import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { GESTOR } from '../../compartido/pruebas/constantes.js';

test('POST /api/users da de alta a una persona, con el nombre en mayúsculas, que sale en el equipo; sin nombre, 400 con el motivo', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, GESTOR);
  const { status, body } = await pedir('/users', { token, metodo: 'POST', cuerpo: { email: ' Ana@SIA.test ', name: ' Ana ', password: 'clave-de-prueba' } });
  assert.equal(status, 200);
  assert.deepEqual({ ...body.user, id: typeof body.user.id }, { id: 'string', email: 'ana@sia.test', name: 'ANA', role: null });
  assert.equal((await pedir('/users', { token })).body.users.some(({ id, email }) => id === body.user.id && email === 'ana@sia.test'), true);
  assert.deepEqual(await pedir('/users', { token, metodo: 'POST', cuerpo: { email: 'luis@sia.test', name: ' ', password: 'clave-de-prueba' } }), { status: 400, body: { error: 'El nombre necesita de 1 a 80 caracteres.' } });
});
