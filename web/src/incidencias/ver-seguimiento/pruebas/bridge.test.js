import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seguimientoDelBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CABECERAS, TIMELINE } from './constantes.js';

test('pide al bridge el seguimiento de la issue, con el id escapado, y devuelve sus movimientos y notas', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await seguimientoDelBridge(api, 'INC 1/x'), TIMELINE);
  assert.deepEqual(llamadas.map(({ clave, cabeceras }) => [clave, cabeceras]), [['GET /api/issues/INC%201%2Fx/timeline', CABECERAS]]);
});

test('si el bridge no lo da, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(seguimientoDelBridge(api, 'INC2'), { message: 'No existe.' });
});
