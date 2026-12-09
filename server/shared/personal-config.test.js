import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanJira, cleanSnowflake, SNOWFLAKE, activeGithubToken, userEnv, cleanEnv } from './personal-config.js';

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
