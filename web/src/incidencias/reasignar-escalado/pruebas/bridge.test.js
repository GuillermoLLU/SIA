import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quedarmelaEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CON_CUERPO } from './constantes.js';

test('quedármela va a su ruta, con el id escapado y lo que lleva', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await quedarmelaEnElBridge(api, 'INC 9/x'), { ok: true });
  assert.deepEqual(llamadas, [
    { clave: 'POST /api/issues/INC%209%2Fx/take', cabeceras: CON_CUERPO, cuerpo: {}, conPlazo: false },
  ]);
});

test('si el bridge no la da, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(quedarmelaEnElBridge(api, 'INC2'), { message: 'Ya la tiene otra persona.' });
});
