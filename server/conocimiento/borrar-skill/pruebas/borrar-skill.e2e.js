import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_CON_SKILLS, QUIEN_PRUEBA_SKILLS, SKILLS } from '../../compartido/pruebas/constantes.js';

test('DELETE /api/skills/:id la quita de la base y de la paleta; borrarla otra vez no falla', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_CON_SKILLS });
  assert.deepEqual(await pedir('/skills/jira', { token, metodo: 'DELETE' }), { status: 200, body: { ok: true, deleted: 'jira' } });
  assert.deepEqual((await pedir('/skills', { token })).body.map(({ id }) => id), ['ajena', 'faq']);
  assert.deepEqual((await pedir('/skills/refresh', { token, metodo: 'POST' })).body.skills.map(({ id }) => id), ['faq']);
  assert.deepEqual(await pedir('/skills/jira', { token, metodo: 'DELETE' }), { status: 200, body: { ok: true, deleted: 'jira' } });
});

test('al borrar la última skill de la base, su copia de este equipo también se va de la paleta', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: { ...BASE_CON_SKILLS, tablas: { ...BASE_CON_SKILLS.tablas, skills: SKILLS.slice(0, 1) } } });
  assert.deepEqual((await pedir('/skills/refresh', { token, metodo: 'POST' })).body.skills.map(({ id }) => id), ['jira']);
  await pedir('/skills/jira', { token, metodo: 'DELETE' });
  assert.deepEqual((await pedir('/skills/refresh', { token, metodo: 'POST' })).body.skills, []);
});
