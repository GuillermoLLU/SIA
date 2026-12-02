import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_CON_SKILLS, HUELLA_SGA, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';
import { FICHEROS_DE_FAQ, NO_ENCONTRADA } from './constantes.js';

test('GET /api/skills/:id da la skill con sus ficheros y la huella de su proyecto; una que no está, 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_CON_SKILLS });
  const { status, body } = await pedir('/skills/faq', { token });
  assert.deepEqual([status, body.scope, body.files], [200, HUELLA_SGA, FICHEROS_DE_FAQ]);
  assert.deepEqual(await pedir('/skills/nada', { token }), { status: 404, body: { error: NO_ENCONTRADA } });
});
