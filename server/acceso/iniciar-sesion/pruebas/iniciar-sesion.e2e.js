import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { CREDENCIALES, E2E } from '../../../shared/pruebas/constantes.js';

test('POST /api/auth/login: un cuerpo nulo se rechaza; con las credenciales, da una sesión que sirve', E2E, async (t) => {
  const { pedir } = await abrirBridge(t, { id: 'u1', email: 'e2e@sia.test', name: 'Elena', views: ['metrics'] });
  assert.deepEqual(await pedir('/auth/login', { metodo: 'POST', cuerpo: null }), { status: 400, body: { error: 'Escribe email y contraseña.' } });
  const { status, body } = await pedir('/auth/login', { metodo: 'POST', cuerpo: CREDENCIALES });
  assert.equal(status, 200);
  assert.equal((await pedir('/metrics/progress', { token: body.token })).status, 200);
});
