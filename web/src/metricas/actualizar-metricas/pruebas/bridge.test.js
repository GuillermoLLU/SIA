import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actualizarEnElBridge, cancelarEnElBridge, comprobarElBridge, leerLasMetricas } from '../ayudantes-bridge.js';
import { anotarLoPedido } from './ayudantes.js';
import { PERIODO } from './constantes.js';

test('comprueba en GET /metrics/ready', async () => {
  const { api, pedidas } = anotarLoPedido();
  await comprobarElBridge(api);
  assert.deepEqual(pedidas, [['/metrics/ready', undefined]]);
});

test('actualiza en POST /metrics/update, con el periodo en el cuerpo solo si lo hay', async () => {
  const { api, pedidas } = anotarLoPedido();
  await actualizarEnElBridge(api);
  await actualizarEnElBridge(api, PERIODO);
  assert.deepEqual(pedidas, [['/metrics/update', { method: 'POST' }], ['/metrics/update', { method: 'POST', body: PERIODO }]]);
});

test('cancela en POST /metrics/cancel', async () => {
  const { api, pedidas } = anotarLoPedido();
  await cancelarEnElBridge(api);
  assert.deepEqual(pedidas, [['/metrics/cancel', { method: 'POST' }]]);
});

test('lee los datos de GET /metrics', async () => {
  const { api, pedidas } = anotarLoPedido();
  assert.deepEqual([await leerLasMetricas(api), pedidas], [{ ruta: '/metrics' }, [['/metrics', undefined]]]);
});
