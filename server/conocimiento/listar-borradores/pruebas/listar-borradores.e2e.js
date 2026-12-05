import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_DEL_LABORATORIO, BORRADOR, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';

test('GET /api/drafts da los borradores de esta persona: ninguno al principio y el que guarda después; lo que no es de ninguna feature de borradores, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_DEL_LABORATORIO });
  assert.deepEqual(await pedir('/drafts', { token }), { status: 200, body: [] });
  await pedir('/drafts/faq', { token, metodo: 'PUT', cuerpo: { files: BORRADOR } });
  assert.deepEqual(await pedir('/drafts', { token }), { status: 200, body: ['faq'] });
  for (const [metodo, ruta] of [['POST', '/drafts'], ['PUT', '/drafts'], ['DELETE', '/drafts'], ['POST', '/drafts/faq']]) {
    assert.deepEqual(await pedir(ruta, { token, metodo }), { status: 404, body: { error: 'no encontrado' } });
  }
});
