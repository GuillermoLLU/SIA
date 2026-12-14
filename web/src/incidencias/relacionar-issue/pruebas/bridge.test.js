import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relacionarEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CON_CUERPO, FAMILIA } from './constantes.js';

test('la petición va a las relaciones de su issue, con el id escapado', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await relacionarEnElBridge(api, 'INC 1/x', { with: 'INC4' }), { family: FAMILIA });
  assert.deepEqual(llamadas, [{ clave: 'POST /api/issues/INC%201%2Fx/links', cabeceras: CON_CUERPO, cuerpo: { with: 'INC4' }, conPlazo: false }]);
});

test('si el bridge no la deja, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(relacionarEnElBridge(api, 'INC2', { with: 'INC9' }), { message: 'Esa incidencia no está en la foto.' });
});
