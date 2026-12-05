import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirEnElBridge, escalarEnElBridge, guardarBorrador } from '../ayudantes-bridge.js';
import { conElBridge } from './ayudantes-puras.js';
import { CABECERAS, CON_CUERPO, ESCALADO } from './constantes-puras.js';
import { AT, INICIO } from './constantes.js';

test('abrir, guardar el borrador y escalar van a la ruta de su issue, con su método y lo que llevan, y devuelven lo que responde el bridge', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await abrirEnElBridge(api, 'INC 1/x'), INICIO);
  assert.deepEqual(await guardarBorrador(api, 'INC1', { reason: 'Mío', step: '3' }), { at: AT });
  assert.deepEqual(await escalarEnElBridge(api, 'INC1', { mode: 'escalate', dest: 'sisupac' }), ESCALADO);
  assert.deepEqual(llamadas, [
    { clave: 'GET /api/issues/INC%201%2Fx/escalate', cabeceras: CABECERAS, cuerpo: undefined, conPlazo: false },
    { clave: 'PUT /api/issues/INC1/escalate/draft', cabeceras: CON_CUERPO, cuerpo: { reason: 'Mío', step: '3' }, conPlazo: false },
    { clave: 'POST /api/issues/INC1/escalate', cabeceras: CON_CUERPO, cuerpo: { mode: 'escalate', dest: 'sisupac' }, conPlazo: false },
  ]);
});

test('un borrador vacío se guarda igual, con su cuerpo vacío', async () => {
  const { api, llamadas } = conElBridge();
  assert.deepEqual(await guardarBorrador(api, 'INC1', {}), { at: AT });
  assert.deepEqual(llamadas.map((llamada) => llamada.cuerpo), [{}]);
});

test('si el bridge lo rechaza, el error llega con su motivo y su estado', async () => {
  const { api, llamadas } = conElBridge();
  await assert.rejects(escalarEnElBridge(api, 'INC2', { mode: 'link' }), { message: 'Ya está escalada', status: 409 });
  await assert.rejects(abrirEnElBridge(api, ''), { message: 'No existe la incidencia', status: 404 });
  assert.deepEqual(llamadas.map((llamada) => llamada.clave), ['POST /api/issues/INC2/escalate', 'GET /api/issues//escalate']);
});
