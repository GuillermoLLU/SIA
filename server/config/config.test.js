import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanGithub, cleanJira, cleanRemedy, cleanSnowflake, SNOWFLAKE, activeGithubToken, userEnv, cleanEnv, migrate, remedyOf, jiraOf, SANDBOX } from './config.js';

test('cleanGithub: entradas con token, nombres por defecto, tope 20 y la activa tiene que existir', () => {
  const g = cleanGithub({ keys: [{ token: ' t1 ' }, { id: 'w', name: ' Trabajo ', token: 't2' }, { token: '' }, null], activeId: 'w' });
  assert.deepEqual(g, { keys: [{ id: 'gh1', name: 'Clave 1', token: 't1' }, { id: 'w', name: 'Trabajo', token: 't2' }], activeId: 'w' });
  assert.equal(cleanGithub({ keys: [{ token: 't' }], activeId: 'nope' }).activeId, null);
  assert.equal(cleanGithub({ keys: Array.from({ length: 25 }, () => ({ token: 't' })) }).keys.length, 20);
  assert.deepEqual(cleanGithub(null), { keys: [], activeId: null });
});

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

test('migrate: usuarios locales y github antiguo; sin nada que migrar, null', () => {
  const live = (s) => (s || []).filter((x) => x.refreshToken);
  assert.equal(migrate({ jira: {} }, live), null);
  assert.deepEqual(migrate({ users: [1], sessions: [{ hash: 'a' }, { hash: 'b', refreshToken: 'r' }] }, live), { sessions: [{ hash: 'b', refreshToken: 'r' }] });
  assert.deepEqual(migrate({ github: { token: 'old' } }, live), { github: { keys: [{ id: 'gh1', name: 'Principal', token: 'old' }], activeId: 'gh1' } });
  assert.equal(migrate({ github: { keys: [], activeId: null } }, live), null);
});

test('cleanRemedy: URL sin barra final, usuario acotado y sin espacios, y sin nada, todo vacío', () => {
  assert.deepEqual(cleanRemedy({ baseUrl: ' https://remedy.x.com/ ', user: ' ana ', password: 'p w' }), { baseUrl: 'https://remedy.x.com', user: 'ana', password: 'p w' });
  assert.deepEqual(cleanRemedy(undefined), { baseUrl: '', user: '', password: '' });
});

test('el sandbox: encendido, Remedy y Jira del entorno de pruebas (también para los chats); apagado, los de la persona', () => {
  const cfg = { remedy: { baseUrl: 'https://remedy/', user: 'ana', password: 'x' }, jira: { baseUrl: 'https://jira', token: 't' } };
  assert.deepEqual([remedyOf(cfg), jiraOf(cfg)], [{ baseUrl: 'https://remedy', user: 'ana', password: 'x' }, { baseUrl: 'https://jira', token: 't' }]);
  const on = { ...cfg, sandbox: { on: true } };
  assert.deepEqual([remedyOf(on), jiraOf(on)], [SANDBOX.remedy, SANDBOX.jira]);
  assert.deepEqual([remedyOf(on).baseUrl, jiraOf(on).baseUrl], ['http://127.0.0.1:8008', 'http://127.0.0.1:8009']);
  assert.deepEqual(userEnv(on), { JIRA_BASE_URL: 'http://127.0.0.1:8009', JIRA_API_TOKEN: 'escritura' });
  remedyOf(on).user = 'otro';
  assert.equal(SANDBOX.remedy.user, 'escritura', 'una copia: no se cambia el sandbox por error');
  assert.deepEqual(remedyOf({}), { baseUrl: '', user: '', password: '' });
});
