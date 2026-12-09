import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encontrarElBridge } from '../encontrar-el-bridge.js';
import { redFalsa } from './ayudantes.js';
import { RESPUESTAS, SOLO_LA_INSTALADA } from './constantes.js';

test('con los puertos en la dirección no pregunta a nadie; sin ellos, a todos los pares, y se queda con el de desarrollo', async (t) => {
  const red = redFalsa(t, RESPUESTAS);
  assert.deepEqual(await encontrarElBridge(new URLSearchParams('ws=5&api=6')), { wsUrl: 'ws://localhost:5', apiBase: 'http://localhost:6/api' });
  assert.equal(red.mock.callCount(), 0);
  assert.deepEqual(await encontrarElBridge(new URLSearchParams('')), { wsUrl: 'ws://localhost:58527', apiBase: 'http://localhost:58528/api' });
  assert.deepEqual(red.mock.calls.map((c) => c.arguments[0]), ['http://localhost:57414/api/ping', 'http://localhost:58528/api/ping', 'http://localhost:59642/api/ping']);
});

test('sin el de desarrollo, el instalado; sin ninguno que responda, el primer par', async (t) => {
  redFalsa(t, SOLO_LA_INSTALADA);
  assert.deepEqual(await encontrarElBridge(new URLSearchParams('')), { wsUrl: 'ws://localhost:57413', apiBase: 'http://localhost:57414/api' });
  t.mock.restoreAll();
  redFalsa(t, {});
  assert.deepEqual(await encontrarElBridge(new URLSearchParams('')), { wsUrl: 'ws://localhost:57413', apiBase: 'http://localhost:57414/api' });
});
