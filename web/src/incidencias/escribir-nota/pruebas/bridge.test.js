import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anotarEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CON_CUERPO } from './constantes.js';

test('la nota va a la ruta de su issue, con el id escapado y lo que lleva', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await anotarEnElBridge(api, 'INC 1/x', { body: 'Hola', visibility: 'public', tag: null }), { id: 'n1' });
  assert.deepEqual(llamadas, [{ clave: 'POST /api/issues/INC%201%2Fx/notes', cabeceras: CON_CUERPO, cuerpo: { body: 'Hola', visibility: 'public', tag: null }, conPlazo: false }]);
});

test('si el bridge no la deja, el error lleva su motivo', async () => {
  const { api } = conElBridge();
  await assert.rejects(anotarEnElBridge(api, 'INC2', { body: 'x', visibility: 'internal', tag: null }), { message: 'La nota necesita texto, hasta 4.000 caracteres.' });
});
