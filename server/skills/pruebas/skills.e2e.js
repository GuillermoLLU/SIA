import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../shared/pruebas/constantes.js';
import { BASE_CON_SKILLS, EN_LA_PALETA, QUIEN_LLEVA_SKILLS } from './constantes.js';

test('/api/skills da las skills con su proyecto y las baja a la paleta, /api/groups solo los proyectos propios y lo que no es de ninguna da 404', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_LLEVA_SKILLS, { base: BASE_CON_SKILLS });
  const { status, body } = await pedir('/skills', { token });
  assert.deepEqual([status, body.map(({ id, scopeName }) => [id, scopeName])], [200, [['faq', 'SGA'], ['jira', null]]]);
  const proyectos = await pedir('/groups', { token });
  assert.deepEqual([proyectos.status, proyectos.body.map(({ name }) => name)], [200, ['SGA']]);
  assert.deepEqual(await pedir('/skills/refresh', { token, metodo: 'POST' }), { status: 200, body: { ok: true, skills: EN_LA_PALETA } });
  assert.deepEqual(await pedir('/skills', { token, metodo: 'PUT' }), { status: 404, body: { error: 'no encontrado' } });
});
