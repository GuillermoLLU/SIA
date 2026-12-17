import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anadirEnElBridge, antecedentesEnElBridge, candidatasDelBridge, traduccionDelBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CABECERAS, CANDIDATAS, CON_CUERPO } from './constantes.js';

const ID = 'INC 1/x';

test('cada paso va a su ruta de la recurrencia de la issue, con el id escapado y lo suyo en el cuerpo', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await candidatasDelBridge(api, ID), CANDIDATAS);
  await anadirEnElBridge(api, ID, ['INC3', 'INC4']);
  await antecedentesEnElBridge(api, ID, ['INC6']);
  assert.deepEqual(llamadas, [
    { clave: 'GET /api/issues/INC%201%2Fx/recurrence', cabeceras: CABECERAS, cuerpo: undefined, conPlazo: false },
    { clave: 'POST /api/issues/INC%201%2Fx/recurrence/add', cabeceras: CON_CUERPO, cuerpo: { children: ['INC3', 'INC4'] }, conPlazo: false },
    { clave: 'POST /api/issues/INC%201%2Fx/recurrence/background', cabeceras: CON_CUERPO, cuerpo: { parents: ['INC6'] }, conPlazo: false },
  ]);
});

test('la traducción de la nota de una candidata se pide a su ruta, con el id escapado', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual([await traduccionDelBridge(api, ID), llamadas], [{ text: 'Hola', translated: true }, [{ clave: 'GET /api/issues/INC%201%2Fx/translation', cabeceras: CABECERAS, cuerpo: undefined, conPlazo: false }]]);
});

test('si el bridge no la deja, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(anadirEnElBridge(api, 'INC2', ['INC3']), { message: 'Esa issue no es tuya.' });
});
