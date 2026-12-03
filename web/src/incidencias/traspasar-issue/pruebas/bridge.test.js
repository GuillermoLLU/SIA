import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anotarEnElBridge, companerosDelBridge, traspasarEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { ANOTADA, CABECERAS, COMPANEROS, CON_CUERPO, TRASPASADA } from './constantes.js';

test('los compañeros, el traspaso y la nota van a su ruta, con el id escapado y lo que llevan', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await companerosDelBridge(api), COMPANEROS);
  assert.deepEqual(await traspasarEnElBridge(api, 'INC 1/x', 'u1', 'Lleva dos llamadas.'), TRASPASADA);
  assert.deepEqual(await anotarEnElBridge(api, 'INC 1/x', 'Traspasada a Maestros: va'), ANOTADA);
  assert.deepEqual(llamadas, [
    { clave: 'GET /api/issues/teammates', cabeceras: CABECERAS, cuerpo: undefined, conPlazo: false },
    { clave: 'POST /api/issues/INC%201%2Fx/transfer', cabeceras: CON_CUERPO, cuerpo: { to: 'u1', comment: 'Lleva dos llamadas.' }, conPlazo: false },
    { clave: 'POST /api/issues/INC%201%2Fx/notes', cabeceras: CON_CUERPO, cuerpo: { body: 'Traspasada a Maestros: va' }, conPlazo: false },
  ]);
});

test('si el bridge no lo deja, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(traspasarEnElBridge(api, 'INC2', 'u1', 'x'), { message: 'Solo puedes traspasar tus incidencias.' });
});
