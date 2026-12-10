import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir, servir } from '../../../shared/pruebas/ayudantes.js';
import { rutaVerConfiguracion } from '../rutas.js';
import { almacenCon } from './ayudantes.js';
import { GUARDADA } from './constantes.js';

test('Jira, GitHub, Snowflake con el rol y el warehouse de soporte si faltan, y la versión; nunca las sesiones ni el candado', async (t) => {
  const url = await servir(t, rutaVerConfiguracion(almacenCon(GUARDADA), '1.2.3'));
  assert.deepEqual(await pedir(url, 'GET'), { status: 200, body: { jira: GUARDADA.jira, remedy: { baseUrl: 'http://remedy.test', user: 'ana', password: 'p' }, sandbox: { on: true, remedy: { baseUrl: 'http://127.0.0.1:8008', user: 'escritura' }, jira: { baseUrl: 'http://127.0.0.1:8009' } }, github: GUARDADA.github, snowflake: { user: 'ana', role: 'R_OTRO', warehouse: 'COMMON_USERS_WH' }, version: '1.2.3' } });
});

test('sin nada guardado, Snowflake sin usuario y con los de soporte', async (t) => {
  const url = await servir(t, rutaVerConfiguracion(almacenCon({}), '1.2.3'));
  assert.deepEqual(await pedir(url, 'GET'), { status: 200, body: { remedy: { baseUrl: '', user: '', password: '' }, sandbox: { on: false, remedy: { baseUrl: 'http://127.0.0.1:8008', user: 'escritura' }, jira: { baseUrl: 'http://127.0.0.1:8009' } }, snowflake: { user: '', role: 'R_SGA_USERS', warehouse: 'COMMON_USERS_WH' }, version: '1.2.3' } });
});
