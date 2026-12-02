import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_CON_SKILLS, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';

test('POST /api/skills/refresh baja las skills de la base y da las de la paleta: las comunes y las de sus proyectos', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_CON_SKILLS });
  const { status, body } = await pedir('/skills/refresh', { token, metodo: 'POST' });
  assert.deepEqual([status, body.ok, body.skills.map(({ id, label }) => [id, label]).sort()], [200, true, [['faq', 'FAQ'], ['jira', 'Jira']]]);
});
