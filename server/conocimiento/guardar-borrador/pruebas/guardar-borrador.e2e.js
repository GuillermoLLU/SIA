import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_DEL_LABORATORIO, BORRADOR, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';
import { CHOQUE, RUTA_DE_OTRA, RUTA_MAL } from './constantes.js';

test('PUT /api/drafts/:id guarda el borrador, lo vuelve a guardar con otros ficheros y rechaza con su motivo, sin tocar lo guardado, una ruta que no vale y otra que es a la vez fichero y carpeta', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_DEL_LABORATORIO });
  assert.deepEqual(await pedir('/drafts/faq', { token, metodo: 'PUT', cuerpo: { files: BORRADOR } }), { status: 200, body: { ok: true } });
  assert.deepEqual(await pedir('/drafts/faq', { token, metodo: 'PUT', cuerpo: { files: BORRADOR.slice(0, 1) } }), { status: 200, body: { ok: true } });
  assert.deepEqual(await pedir('/drafts/faq', { token, metodo: 'PUT', cuerpo: { files: [{ path: '../fuera.md', content: 'x' }] } }), { status: 400, body: { error: RUTA_MAL } });
  assert.deepEqual(await pedir('/drafts/faq', { token, metodo: 'PUT', cuerpo: { files: CHOQUE } }), { status: 400, body: { error: RUTA_DE_OTRA } });
  assert.deepEqual(await pedir('/drafts/faq', { token }), { status: 200, body: { id: 'faq', files: BORRADOR.slice(0, 1) } });
});
