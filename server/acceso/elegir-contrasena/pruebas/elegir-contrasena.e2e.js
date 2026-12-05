import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';

test('POST /api/auth/password: un cuerpo nulo se rechaza; elegida, la sesión ya sirve', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, { id: 'u1', email: 'e2e@sia.test', name: 'Elena', views: ['metrics'], must_change_password: true });
  assert.equal((await pedir('/auth/password', { token, metodo: 'POST', cuerpo: null })).status, 400);
  assert.deepEqual(await pedir('/auth/password', { token, metodo: 'POST', cuerpo: { password: 'Nueva-Clave-2026' } }), { status: 200, body: { ok: true } });
  assert.equal((await pedir('/metrics/progress', { token })).status, 200);
});
