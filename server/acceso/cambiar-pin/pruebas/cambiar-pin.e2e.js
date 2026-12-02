import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';

test('PUT /api/lock/key: pone el PIN y, con él puesto, un cuerpo nulo no lo cambia', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, { id: 'u1', email: 'e2e@sia.test', name: 'Elena', views: ['metrics'] });
  assert.deepEqual(await pedir('/lock/key', { token, metodo: 'PUT', cuerpo: { key: '2468' } }), { status: 200, body: { ok: true, hasKey: true, len: 4 } });
  assert.deepEqual(await pedir('/lock/key', { token, metodo: 'PUT', cuerpo: null }), { status: 403, body: { error: 'El PIN actual no es correcto.' } });
  assert.deepEqual(await pedir('/lock'), { status: 200, body: { hasKey: true, locked: false, len: 4 } });
});
