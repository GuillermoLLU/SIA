import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { QUIEN } from './constantes.js';

test('PUT /api/config guarda Jira, una clave de GitHub y el usuario de Snowflake, saneados, y se leen después', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN);
  const guardado = await pedir('/config', { token, metodo: 'PUT', cuerpo: { jira: { baseUrl: ' https://jira.prueba.test ', token: ' t ' }, github: { keys: [{ id: 'a', name: 'Trabajo', token: ' ghp_prueba ' }], activeId: 'a' }, snowflake: { user: ' ANA@PRUEBA.TEST ' } } });
  const { body } = await pedir('/config', { token });
  assert.deepEqual([guardado, body.jira, body.github, body.snowflake.user], [{ status: 200, body: { ok: true } }, { baseUrl: 'https://jira.prueba.test', token: 't' }, { keys: [{ id: 'a', name: 'Trabajo', token: 'ghp_prueba' }], activeId: 'a' }, 'ANA@PRUEBA.TEST']);
});
