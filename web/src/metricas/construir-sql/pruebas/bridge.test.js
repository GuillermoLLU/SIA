import { test } from 'node:test';
import assert from 'node:assert/strict';
import { consultaDelBridge } from '../ayudantes-bridge.js';

test('pide la consulta de ese periodo, con las fechas escapadas, y devuelve su texto', async () => {
  const pedidas = [];
  const consulta = await consultaDelBridge(async (ruta) => { pedidas.push(ruta); return { sql: 'SELECT 1' }; }, '2026-01-01', 'a&b=c');
  assert.deepEqual([consulta, pedidas], ['SELECT 1', ['/metrics/sql?from=2026-01-01&to=a%26b%3Dc']]);
});
