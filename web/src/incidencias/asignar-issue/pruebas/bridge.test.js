import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asignarEnElBridge, equipoDelBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { EQUIPO } from './constantes.js';

test('el equipo se pide a su ruta y llega su lista; vacía, vacía', async () => {
  const lleno = conElBridge({ 'GET /api/backlog/people': [200, { people: EQUIPO }] });
  const vacio = conElBridge({ 'GET /api/backlog/people': [200, { people: [] }] });
  assert.deepEqual([await equipoDelBridge(lleno.api), lleno.llamadas, await equipoDelBridge(vacio.api)], [EQUIPO, [['GET', '/api/backlog/people', undefined]], []]);
});

test('asignar manda a quién, por POST, a la ruta de la issue con su id escapado', async () => {
  const { api, llamadas } = conElBridge({ 'POST /api/backlog/INC%201%2Fx/assign': [200, { ok: true }] });
  assert.deepEqual([await asignarEnElBridge(api, 'INC 1/x', 'u-ana'), llamadas], [{ ok: true }, [['POST', '/api/backlog/INC%201%2Fx/assign', '{"to":"u-ana"}']]]);
});

test('sin nadie elegido, o si el bridge no deja asignar, el error lleva su motivo', async () => {
  const { api, llamadas } = conElBridge({ 'POST /api/backlog/INC1/assign': [400, { error: 'Elige a quién asignarla.' }] });
  await assert.rejects(asignarEnElBridge(api, 'INC1', ''), { message: 'Elige a quién asignarla.' });
  assert.deepEqual(llamadas, [['POST', '/api/backlog/INC1/assign', '{"to":""}']]);
});
