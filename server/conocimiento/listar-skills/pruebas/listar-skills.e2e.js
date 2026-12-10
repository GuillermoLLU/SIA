import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_CON_SKILLS, HUELLA_SGA, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';
import { HUELLA_AJENA } from './constantes.js';

test('GET /api/skills da las skills con la huella y el nombre de su proyecto, sin ningún token', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_CON_SKILLS });
  const { status, body } = await pedir('/skills', { token });
  assert.deepEqual([status, body.map(({ id, scope, scopeName }) => [id, scope, scopeName])], [200, [['ajena', HUELLA_AJENA, 'Otro'], ['faq', HUELLA_SGA, 'SGA'], ['jira', null, null]]]);
  assert.doesNotMatch(JSON.stringify(body), /prj-/);
});
