import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cogerEnElBridge } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CON_CINCO, CON_CUERPO, RUTAS_DEL_BRIDGE } from './constantes.js';

test('coger la siguiente la pide al bridge y devuelve la que le ha tocado', async () => {
  const { api, llamadas } = conElBridge(RUTAS_DEL_BRIDGE);
  assert.deepEqual(await cogerEnElBridge(api), { id: 'INC7' });
  assert.deepEqual(llamadas, [{ clave: 'POST /api/issues/next', cabeceras: CON_CUERPO, cuerpo: {}, conPlazo: false }]);
});

test('si el bridge no la deja coger, el error lleva su motivo', async () => {
  const { api } = conElBridge(CON_CINCO);
  await assert.rejects(cogerEnElBridge(api), { message: 'Ya tienes cinco en curso: termina una antes de coger otra.' });
});
