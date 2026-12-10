import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colaDelBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { DATOS } from './constantes.js';

test('la cola se pide con la regla escapada en la consulta, también vacía, y llega tal cual', async () => {
  const { api, llamadas } = conElBridge({ 'GET /api/backlog?rule=basic': [200, DATOS], 'GET /api/backlog?rule=r%201%2Fx%3F%26y': [200, DATOS], 'GET /api/backlog?rule=': [200, DATOS] });
  const datos = [await colaDelBridge(api, 'basic'), await colaDelBridge(api, 'r 1/x?&y'), await colaDelBridge(api, '')];
  assert.deepEqual([datos, llamadas], [[DATOS, DATOS, DATOS], [['GET', '/api/backlog?rule=basic', undefined], ['GET', '/api/backlog?rule=r%201%2Fx%3F%26y', undefined], ['GET', '/api/backlog?rule=', undefined]]]);
});

test('si el bridge no la da, el error lleva su motivo', async () => {
  const { api } = conElBridge({ 'GET /api/backlog?rule=nope': [404, { error: 'No existe.' }] });
  await assert.rejects(colaDelBridge(api, 'nope'), { message: 'No existe.' });
});
