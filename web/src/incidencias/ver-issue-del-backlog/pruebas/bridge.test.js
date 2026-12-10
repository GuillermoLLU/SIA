import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issueDelBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { DETALLE } from './constantes.js';

test('la issue se pide por su id escapado y llega tal cual', async () => {
  const { api, llamadas } = conElBridge({ 'GET /api/backlog/INC1': [200, DETALLE], 'GET /api/backlog/INC%201%2Fx%3F': [200, DETALLE] });
  const detalles = [await issueDelBridge(api, 'INC1'), await issueDelBridge(api, 'INC 1/x?')];
  assert.deepEqual([detalles, llamadas], [[DETALLE, DETALLE], [['GET', '/api/backlog/INC1', undefined], ['GET', '/api/backlog/INC%201%2Fx%3F', undefined]]]);
});

test('sin id o si el bridge no la da, el error lleva su motivo', async () => {
  const { api } = conElBridge({ 'GET /api/backlog/': [404, { error: 'No existe.' }], 'GET /api/backlog/INC9': [404, { error: 'No existe.' }] });
  await assert.rejects(issueDelBridge(api, ''), { message: 'No existe.' });
  await assert.rejects(issueDelBridge(api, 'INC9'), { message: 'No existe.' });
});
