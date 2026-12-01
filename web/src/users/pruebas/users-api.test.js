import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createUsersApi } from '../users-api.js';
import { createApi } from '../../ui/api.js';
import { redFalsa } from '../../ui/pruebas/ayudantes-red.js';
import { API_BASE, ID_RARO, PERSONAS, REGLAS, ROLES } from './constantes.js';

const cliente = () => createUsersApi(createApi(API_BASE, () => ({})));

test('las listas de Equipo: personas, roles y reglas, sin su envoltorio', async (t) => {
  redFalsa(t, {
    'GET /api/users': () => ({ status: 200, body: { users: PERSONAS } }),
    'GET /api/users/roles': () => ({ status: 200, body: { roles: ROLES } }),
    'GET /api/users/rules': () => ({ status: 200, body: { rules: REGLAS } }),
  });
  const api = cliente();
  assert.deepEqual([await api.list(), await api.roles(), await api.rules()], [PERSONAS, ROLES, REGLAS]);
});

test('dar de alta, cambiar y dar de baja a una persona, con su id escapado en la ruta', async (t) => {
  const llamadas = redFalsa(t, {
    'POST /api/users': () => ({ status: 200, body: { user: { id: 'u-nueva' } } }),
    'PUT /api/users/a%2Fb%20c': () => ({ status: 200, body: { ok: true } }),
    'DELETE /api/users/a%2Fb%20c': () => ({ status: 200, body: { ok: true } }),
  });
  const api = cliente();
  assert.deepEqual(await api.create({ email: 'ana@sia.test' }), { user: { id: 'u-nueva' } });
  assert.deepEqual(await api.update(ID_RARO, { name: 'Ana' }), { ok: true });
  assert.deepEqual(await api.remove(ID_RARO), { ok: true });
  assert.deepEqual(llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), [
    ['POST /api/users', { email: 'ana@sia.test' }],
    ['PUT /api/users/a%2Fb%20c', { name: 'Ana' }],
    ['DELETE /api/users/a%2Fb%20c', undefined],
  ]);
});
