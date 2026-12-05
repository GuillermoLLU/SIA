import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_CON_SKILLS, HUELLA_SGA, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';

test('GET /api/groups da los proyectos propios con su huella', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_CON_SKILLS });
  assert.deepEqual(await pedir('/groups', { token }), { status: 200, body: [{ id: HUELLA_SGA, name: 'SGA' }] });
});

test('lo de /api/skills y /api/groups que no es de ninguna feature de skills da 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_CON_SKILLS });
  for (const [metodo, ruta] of [['POST', '/groups'], ['GET', '/groups/x'], ['POST', '/skills'], ['PUT', '/skills/faq'], ['POST', '/skills/otra']]) {
    assert.deepEqual(await pedir(ruta, { token, metodo }), { status: 404, body: { error: 'no encontrado' } });
  }
});
