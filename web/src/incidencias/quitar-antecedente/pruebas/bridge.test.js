import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quitarEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CON_CUERPO } from './constantes.js';

test('la petición va a los antecedentes de su issue, con el id escapado y el antecedente en el cuerpo', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await quitarEnElBridge(api, 'INC 1/x', 'INC6'), { family: null });
  assert.deepEqual(llamadas, [{ clave: 'DELETE /api/issues/INC%201%2Fx/backgrounds', cabeceras: CON_CUERPO, cuerpo: { background: 'INC6' }, conPlazo: false }]);
});

test('si el bridge no lo deja, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(quitarEnElBridge(api, 'INC2', 'INC6'), { message: 'Esa issue no es tuya.' });
});
