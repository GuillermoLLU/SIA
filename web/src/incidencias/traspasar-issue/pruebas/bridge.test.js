import { test } from 'node:test';
import assert from 'node:assert/strict';
import { traspasarEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CON_CUERPO, TRASPASADA } from './constantes.js';

test('el traspaso va a su ruta, con el id escapado y lo que lleva', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await traspasarEnElBridge(api, 'INC 1/x', 'u1', 'Lleva dos llamadas.'), TRASPASADA);
  assert.deepEqual(llamadas, [
    { clave: 'POST /api/issues/INC%201%2Fx/transfer', cabeceras: CON_CUERPO, cuerpo: { to: 'u1', comment: 'Lleva dos llamadas.' }, conPlazo: false },
  ]);
});

test('si el bridge no lo deja, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(traspasarEnElBridge(api, 'INC2', 'u1', 'x'), { message: 'Solo puedes traspasar tus incidencias.' });
});
