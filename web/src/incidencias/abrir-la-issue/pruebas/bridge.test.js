import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issueDelBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { ABIERTA } from './constantes.js';

test('la issue se pide por su id escapado y llega tal cual', async () => {
  const { api, llamadas } = conElBridge({ 'GET /api/issues/INC1': [200, ABIERTA], 'GET /api/issues/INC%201%2Fx%3F': [200, ABIERTA] });
  const abiertas = [await issueDelBridge(api, 'INC1'), await issueDelBridge(api, 'INC 1/x?')];
  assert.deepEqual([abiertas, llamadas], [[ABIERTA, ABIERTA], [['GET', '/api/issues/INC1', undefined], ['GET', '/api/issues/INC%201%2Fx%3F', undefined]]]);
});

test('sin id o si el bridge no la da, el error lleva su motivo', async () => {
  const { api } = conElBridge({ 'GET /api/issues/': [404, { error: 'No existe.' }], 'GET /api/issues/INC9': [404, { error: 'No existe.' }] });
  await assert.rejects(issueDelBridge(api, ''), { message: 'No existe.' });
  await assert.rejects(issueDelBridge(api, 'INC9'), { message: 'No existe.' });
});
