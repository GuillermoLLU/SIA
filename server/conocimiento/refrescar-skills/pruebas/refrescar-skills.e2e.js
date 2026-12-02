import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { esperarA } from '../../compartido/pruebas/ayudantes.js';
import { BASE_CON_SKILLS, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';

test('POST /api/skills/refresh baja las skills de la base y da las de la paleta: las comunes y las de sus proyectos', E2E, async (t) => {
  const { pedir, token, salida } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_CON_SKILLS });
  await esperarA(() => salida().split('sincronizadas').length === 2);
  const { status, body } = await pedir('/skills/refresh', { token, metodo: 'POST' });
  assert.deepEqual([status, body.ok, body.skills.map(({ id, label }) => [id, label]).sort()], [200, true, [['faq', 'FAQ'], ['jira', 'Jira']]]);
  await esperarA(() => salida().split('sincronizadas').length === 3);
});
