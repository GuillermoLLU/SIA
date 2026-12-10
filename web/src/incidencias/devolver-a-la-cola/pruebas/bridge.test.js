import { test } from 'node:test';
import assert from 'node:assert/strict';
import { devolverEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CON_CUERPO } from './constantes.js';

test('devolver va a la ruta de la issue, con el id escapado', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await devolverEnElBridge(api, 'INC 1/x'), { ok: true });
  assert.deepEqual(llamadas, [{ clave: 'POST /api/issues/INC%201%2Fx/release', cabeceras: CON_CUERPO, cuerpo: {}, conPlazo: false }]);
});

test('si el bridge no la deja, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(devolverEnElBridge(api, 'INC2'), { message: 'Esa issue ya no es tuya.' });
});
