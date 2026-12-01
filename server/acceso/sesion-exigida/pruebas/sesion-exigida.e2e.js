import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E } from '../../compartido/pruebas/constantes.js';

test('la API pide sesión: sin ella, 401; con ella, pasa; con la contraseña por elegir, 401 hasta elegirla; un adjunto no la pide', E2E, async (t) => {
  const [normal, pendiente] = await Promise.all([
    abrirBridge(t, { id: 'u1', email: 'e2e@sia.test', name: 'Elena', views: ['metrics'] }),
    abrirBridge(t, { id: 'u2', email: 'e2e@sia.test', name: 'Luis', views: ['metrics'], must_change_password: true }),
  ]);
  assert.deepEqual(await normal.pedir('/metrics/progress'), { status: 401, body: { error: 'Inicia sesión.', auth: true } });
  assert.deepEqual(await normal.pedir('/metrics/progress', { token: normal.token }), { status: 200, body: { progress: null } });
  assert.deepEqual(await pendiente.pedir('/metrics/progress', { token: pendiente.token }), { status: 401, body: { error: 'Elige tu contraseña para seguir.', auth: true } });
  assert.deepEqual(await normal.pedir('/uploads/nada.png'), { status: 404, body: { error: 'no encontrado' } });
});
