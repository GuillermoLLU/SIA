import test from 'node:test';
import assert from 'node:assert/strict';
import { configRoutes } from './routes.js';

const setup = (cfg = {}, remedy = {}, onSandbox) => {
  const store = { read: () => cfg, patch: (c) => { cfg = { ...cfg, ...c }; } };
  const route = configRoutes(store, { json: (res, status, body) => Object.assign(res, { status, body }), readBody: async (req) => req.body, version: '1.2.3', remedy, onSandbox });
  return { call: async (method, body, rest) => { const res = {}; await route({ method, body }, res, rest); return res; }, cfg: () => cfg };
};

test('GET: Jira, Remedy, GitHub, Snowflake y la versión; nunca sesiones ni candado', async () => {
  const { call } = setup({ jira: { baseUrl: 'u' }, github: { keys: [] }, snowflake: { user: 'ana' }, sessions: [1], lock: {} });
  assert.deepEqual((await call('GET')).body, { jira: { baseUrl: 'u' }, remedy: { baseUrl: '', user: '', password: '' },
    sandbox: { on: false, remedy: { baseUrl: 'http://127.0.0.1:8008', user: 'escritura' }, jira: { baseUrl: 'http://127.0.0.1:8009' } }, github: { keys: [] },
    snowflake: { user: 'ana', role: 'R_SGA_USERS', warehouse: 'COMMON_USERS_WH' }, version: '1.2.3' });
});

test('PUT: solo lo que viene, saneado; lo desconocido no se guarda', async () => {
  const s = setup({ sessions: [1] });
  await s.call('PUT', { jira: { baseUrl: ' j ' }, snowflake: { user: ' ana ' }, theme: { id: 'dark' } });
  assert.deepEqual(s.cfg(), { sessions: [1], jira: { baseUrl: 'j', token: '' }, snowflake: { user: 'ana', role: 'R_SGA_USERS', warehouse: 'COMMON_USERS_WH' } });
});

test('PUT de Snowflake: cambia el usuario y deja el rol y el warehouse tal como están en la configuración', async () => {
  const s = setup({ snowflake: { user: 'ana', role: 'R_OTRO', warehouse: 'WH_OTRO' } });
  await s.call('PUT', { snowflake: { user: 'luis', role: 'R_NUEVO', warehouse: 'WH_NUEVO' } });
  assert.deepEqual(s.cfg().snowflake, { user: 'luis', role: 'R_OTRO', warehouse: 'WH_OTRO' }, 'lo que llegue de rol y warehouse no cuenta');
});

test('PUT de Snowflake con null: no revienta; queda sin usuario y con el rol y el warehouse de antes', async () => {
  const s = setup({ snowflake: { user: 'ana', role: 'R_OTRO', warehouse: 'WH_OTRO' } });
  assert.equal((await s.call('PUT', { snowflake: null })).status, 200);
  assert.deepEqual(s.cfg().snowflake, { user: '', role: 'R_OTRO', warehouse: 'WH_OTRO' });
});

test('PUT de Remedy: la URL sin barra final, el usuario sin espacios y la contraseña tal cual', async () => {
  const s = setup();
  await s.call('PUT', { remedy: { baseUrl: ' http://127.0.0.1:8008// ', user: ' ana ', password: ' clave ' } });
  assert.deepEqual(s.cfg().remedy, { baseUrl: 'http://127.0.0.1:8008', user: 'ana', password: ' clave ' });
});

test('POST /remedy/check: prueba la conexión con Remedy y devuelve su respuesta o su error', async () => {
  const ok = setup({}, { check: async () => ({ ok: true, user: 'ana', url: 'u' }) });
  assert.deepEqual(await ok.call('POST', {}, ['remedy', 'check']), { status: 200, body: { ok: true, user: 'ana', url: 'u' } });
  const denied = setup({}, { check: async () => { throw Object.assign(new Error('Remedy dice que no tienes permiso'), { status: 403 }); } });
  assert.deepEqual(await denied.call('POST', {}, ['remedy', 'check']), { status: 403, body: { error: 'Remedy dice que no tienes permiso' } });
  assert.equal((await ok.call('GET', {}, ['remedy', 'check'])).status, 404);
  assert.equal((await ok.call('GET', {}, ['otra'])).status, 404);
});

test('PUT del sandbox: se enciende y se apaga sin tocar las credenciales; solo al cambiar, onSandbox', async () => {
  const seen = [];
  const s = setup({ remedy: { baseUrl: 'https://remedy', user: 'ana', password: 'x' }, jira: { baseUrl: 'https://jira', token: 't' } }, {}, (on) => seen.push(on));
  await s.call('PUT', { sandbox: { on: true, remedy: { baseUrl: 'http://otro' } } });
  assert.deepEqual(s.cfg().sandbox, { on: true }, 'solo encendido o apagado: las URLs son las del entorno de pruebas');
  assert.deepEqual([s.cfg().remedy.baseUrl, s.cfg().jira.token], ['https://remedy', 't']);
  assert.equal((await s.call('GET')).body.sandbox.on, true);
  await s.call('PUT', { sandbox: { on: true } });
  await s.call('PUT', { sandbox: { on: 'sí' } });
  assert.deepEqual([seen, s.cfg().sandbox], [[true, false], { on: false }], 'solo true lo enciende');
});
