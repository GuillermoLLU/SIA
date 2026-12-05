import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { esperarA } from '../../compartido/pruebas/ayudantes.js';
import { BASE_CON_SKILLS, QUIEN_PRUEBA_SKILLS, SKILLS } from '../../compartido/pruebas/constantes.js';

test('DELETE /api/skills/:id la quita de la base y de la copia de este equipo, aunque fuera la última; borrarla otra vez no falla', E2E, async (t) => {
  const { pedir, token, salida } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: { ...BASE_CON_SKILLS, tablas: { ...BASE_CON_SKILLS.tablas, skills: SKILLS.slice(0, 1) } } });
  assert.deepEqual(await pedir('/skills/jira', { token, metodo: 'DELETE' }), { status: 200, body: { ok: true, deleted: 'jira' } });
  await esperarA(() => salida().includes('0 skills en la base'));
  assert.deepEqual((await pedir('/skills', { token })).body, []);
  assert.deepEqual((await pedir('/skills/refresh', { token, metodo: 'POST' })).body.skills, []);
  assert.deepEqual(await pedir('/skills/jira', { token, metodo: 'DELETE' }), { status: 200, body: { ok: true, deleted: 'jira' } });
});
