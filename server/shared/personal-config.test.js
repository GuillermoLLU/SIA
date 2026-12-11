import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanJira, cleanRemedy, cleanSandbox, cleanSnowflake, jiraOf, remedyOf, SANDBOX, SNOWFLAKE, activeGithubToken, userEnv, cleanEnv } from './personal-config.js';

test('cleanSnowflake: recortado; sin rol ni warehouse, los de soporte', () => {
  assert.deepEqual(cleanSnowflake({ user: ' ana@ext.inditex.com ', role: ' OTRO ' }), { user: 'ana@ext.inditex.com', role: 'OTRO', warehouse: SNOWFLAKE.warehouse });
  assert.deepEqual(cleanSnowflake(undefined), { user: '', role: 'R_SGA_USERS', warehouse: 'COMMON_USERS_WH' });
});

test('cleanJira: recortado y siempre con los dos campos', () => {
  assert.deepEqual(cleanJira({ baseUrl: ' https://jira ', token: ' x ' }), { baseUrl: 'https://jira', token: 'x' });
  assert.deepEqual(cleanJira(undefined), { baseUrl: '', token: '' });
});

test('userEnv: Jira y la clave de GitHub activa, nada más', () => {
  const cfg = { jira: { baseUrl: 'https://jira', token: 'jt' }, github: { keys: [{ id: 'a', token: 'ga' }, { id: 'b', token: 'gb' }], activeId: 'b' } };
  assert.deepEqual(userEnv(cfg), { JIRA_BASE_URL: 'https://jira', JIRA_API_TOKEN: 'jt', GH_TOKEN: 'gb', GITHUB_TOKEN: 'gb' });
  assert.deepEqual(userEnv({ github: { keys: [{ id: 'a', token: 'ga' }], activeId: null } }), {});
  assert.equal(activeGithubToken({}), '');
});

test('cleanEnv: fuera los tokens de GitHub heredados', () => {
  assert.deepEqual(cleanEnv({ PATH: '/bin', GH_TOKEN: 'x', GITHUB_TOKEN: 'y', COPILOT_GITHUB_TOKEN: 'z' }), { PATH: '/bin' });
});

test('cleanRemedy: la URL sin barras al final, el usuario recortado y acotado, la contraseña tal cual', () => {
  assert.deepEqual(cleanRemedy({ baseUrl: ' http://r.test// ', user: ` ${'u'.repeat(210)} `, password: ' p ' }), { baseUrl: 'http://r.test', user: 'u'.repeat(200), password: ' p ' });
  assert.deepEqual(cleanRemedy(undefined), { baseUrl: '', user: '', password: '' });
});

test('el sandbox: encendido solo con on: true; con él, Remedy y Jira son los del entorno de pruebas; sin él, los de la persona', () => {
  assert.deepEqual([cleanSandbox({ on: true }), cleanSandbox({ on: 'true' }), cleanSandbox(null)], [{ on: true }, { on: false }, { on: false }]);
  const cfg = { remedy: { baseUrl: 'http://r/', user: 'ana', password: 'x' }, jira: { baseUrl: 'http://j', token: 't' } };
  assert.deepEqual([remedyOf(cfg), jiraOf(cfg)], [{ baseUrl: 'http://r', user: 'ana', password: 'x' }, { baseUrl: 'http://j', token: 't' }]);
  assert.deepEqual([remedyOf({ ...cfg, sandbox: { on: true } }), jiraOf({ ...cfg, sandbox: { on: true } })], [SANDBOX.remedy, SANDBOX.jira]);
  assert.notEqual(remedyOf({ sandbox: { on: true } }), SANDBOX.remedy, 'una copia: no se toca la del sandbox');
  assert.deepEqual(userEnv({ ...cfg, sandbox: { on: true } }), { JIRA_BASE_URL: 'http://127.0.0.1:8009', JIRA_API_TOKEN: 'escritura' });
});
