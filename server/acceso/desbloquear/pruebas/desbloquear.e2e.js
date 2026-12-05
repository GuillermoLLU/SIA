import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';

test('POST /api/lock/off: un cuerpo nulo es un PIN incorrecto; con el bueno, quita el candado', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, { id: 'u1', email: 'e2e@sia.test', name: 'Elena', views: ['metrics'] });
  await pedir('/lock/on', { token, metodo: 'POST', cuerpo: { key: '2468' } });
  assert.deepEqual(await pedir('/lock/off', { metodo: 'POST', cuerpo: null }), { status: 403, body: { error: 'PIN incorrecto.' } });
  assert.deepEqual(await pedir('/lock/off', { metodo: 'POST', cuerpo: { key: '2468' } }), { status: 200, body: { locked: false } });
  assert.deepEqual(await pedir('/lock'), { status: 200, body: { hasKey: true, locked: false, len: 4 } });
});
