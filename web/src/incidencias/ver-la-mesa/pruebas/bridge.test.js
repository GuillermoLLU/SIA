import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mesaDelBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { DATOS } from './constantes.js';

test('la mesa se pide a su ruta y llega tal cual', async () => {
  const { api, llamadas } = conElBridge({ 'GET /api/issues': [200, DATOS] });
  assert.deepEqual([await mesaDelBridge(api), llamadas], [DATOS, [['GET', '/api/issues', undefined]]]);
});

test('si el bridge no la da, el error lleva su motivo', async () => {
  const { api } = conElBridge({ 'GET /api/issues': [503, { error: 'La base no responde.' }] });
  await assert.rejects(mesaDelBridge(api), { message: 'La base no responde.' });
});
