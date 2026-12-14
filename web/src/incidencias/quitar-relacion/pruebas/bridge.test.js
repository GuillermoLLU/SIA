import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quitarEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CON_CUERPO } from './constantes.js';

test('la petición va a las relaciones de su issue, con el id escapado y la hija en el cuerpo', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await quitarEnElBridge(api, 'INC 1/x', 'INC7'), { family: null });
  assert.deepEqual(llamadas, [{ clave: 'DELETE /api/issues/INC%201%2Fx/links', cabeceras: CON_CUERPO, cuerpo: { child: 'INC7' }, conPlazo: false }]);
});

test('si el bridge no la deja, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(quitarEnElBridge(api, 'INC2', 'INC7'), { message: 'Esa issue no es tuya.' });
});
