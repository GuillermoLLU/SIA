import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';

test('POST /api/lock/on: sin PIN y con un cuerpo nulo dice que falta; con el elegido, echa el candado', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, { id: 'u1', email: 'e2e@sia.test', name: 'Elena', views: ['metrics'] });
  assert.deepEqual(await pedir('/lock/on', { token, metodo: 'POST', cuerpo: null }), { status: 409, body: { error: 'Aún no hay PIN de bloqueo.', hasKey: false } });
  assert.deepEqual(await pedir('/lock/on', { token, metodo: 'POST', cuerpo: { key: '2468' } }), { status: 200, body: { locked: true } });
  assert.deepEqual(await pedir('/lock'), { status: 200, body: { hasKey: true, locked: true, len: 4 } });
});
