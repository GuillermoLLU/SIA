import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agruparEnElBridge, anadirEnElBridge, antecedentesEnElBridge, candidatasDelBridge, sinRecurrenciaEnElBridge, vincularEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CABECERAS, CANDIDATAS, CON_CUERPO } from './constantes.js';

const ID = 'INC 1/x';

test('cada paso va a su ruta de la recurrencia de la issue, con el id escapado y lo suyo en el cuerpo', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await candidatasDelBridge(api, ID), CANDIDATAS);
  await vincularEnElBridge(api, ID, 'INC2');
  await agruparEnElBridge(api, ID, { children: ['INC3'], problem: 'x' });
  await anadirEnElBridge(api, ID, ['INC3', 'INC4']);
  await sinRecurrenciaEnElBridge(api, ID);
  await antecedentesEnElBridge(api, ID, ['INC6']);
  assert.deepEqual(llamadas, [
    { clave: 'GET /api/issues/INC%201%2Fx/recurrence', cabeceras: CABECERAS, cuerpo: undefined, conPlazo: false },
    { clave: 'POST /api/issues/INC%201%2Fx/recurrence/join', cabeceras: CON_CUERPO, cuerpo: { parent: 'INC2' }, conPlazo: false },
    { clave: 'POST /api/issues/INC%201%2Fx/recurrence/group', cabeceras: CON_CUERPO, cuerpo: { children: ['INC3'], problem: 'x' }, conPlazo: false },
    { clave: 'POST /api/issues/INC%201%2Fx/recurrence/add', cabeceras: CON_CUERPO, cuerpo: { children: ['INC3', 'INC4'] }, conPlazo: false },
    { clave: 'POST /api/issues/INC%201%2Fx/recurrence/none', cabeceras: CON_CUERPO, cuerpo: {}, conPlazo: false },
    { clave: 'POST /api/issues/INC%201%2Fx/recurrence/background', cabeceras: CON_CUERPO, cuerpo: { parents: ['INC6'] }, conPlazo: false },
  ]);
});

test('si el bridge no la deja, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(vincularEnElBridge(api, 'INC2', 'INC3'), { message: 'Esa issue no es tuya.' });
});
