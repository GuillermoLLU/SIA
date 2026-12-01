import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E } from '../../compartido/pruebas/constantes.js';

test('con el candado echado la API responde 423, salvo el ping y el propio candado; al quitarlo, todo vuelve', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, { id: 'u1', email: 'e2e@sia.test', name: 'Elena', views: ['metrics'] });
  assert.deepEqual(await pedir('/lock/on', { token, metodo: 'POST', cuerpo: { key: '2468' } }), { status: 200, body: { locked: true } });
  assert.deepEqual(await pedir('/metrics/progress', { token }), { status: 423, body: { error: 'pantalla bloqueada', locked: true } });
  assert.equal((await pedir('/ping')).status, 200);
  assert.deepEqual(await pedir('/lock'), { status: 200, body: { hasKey: true, locked: true, len: 4 } });
  assert.deepEqual(await pedir('/lock/off', { metodo: 'POST', cuerpo: { key: '2468' } }), { status: 200, body: { locked: false } });
  assert.deepEqual(await pedir('/metrics/progress', { token }), { status: 200, body: { progress: null } });
});
