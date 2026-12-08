import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRemedyClient, explain } from './client.js';
import { createHandler } from '../entorno-falso/remedy/http.js';
import { createRemedy } from '../entorno-falso/remedy/remedy.js';
import { createSessions } from '../entorno-falso/remedy/sessions.js';
import { seedOf } from '../entorno-falso/remedy/seed.js';
import { DEMO_ROWS } from '../entorno-falso/remedy/demo.js';

const USERS = { ana: { password: 'clave', access: 'write' }, luis: { password: 'otra', access: 'none' } };

// SIA contra el Remedy falso de verdad, por red
const fake = async (t, { now } = {}) => {
  const server = http.createServer(createHandler({ remedy: createRemedy(seedOf(DEMO_ROWS)), sessions: createSessions({ users: USERS, ttlMs: 1000, now }), save: () => {} }));
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  t.after(() => server.close());
  return `http://127.0.0.1:${server.address().port}`;
};
// fetch que cuenta los login, para ver cuándo se reutiliza el token
const counting = () => {
  const calls = { login: 0 };
  return { calls, fetch: (url, opts) => { if (String(url).endsWith('/api/jwt/login')) calls.login++; return fetch(url, opts); } };
};

test('probar la conexión: entra, lee y reutiliza el token mientras vale', async (t) => {
  const baseUrl = await fake(t);
  const { calls, fetch } = counting();
  const remedy = createRemedyClient({ config: () => ({ baseUrl, user: 'ana', password: 'clave' }), fetch });
  assert.deepEqual(await remedy.check(), { ok: true, user: 'ana', url: baseUrl });
  await remedy.check();
  assert.equal(calls.login, 1);
});

test('con el token caducado vuelve a entrar una vez, sin que la persona lo note', async (t) => {
  let clock = 0;
  const baseUrl = await fake(t, { now: () => clock });
  const { calls, fetch } = counting();
  const remedy = createRemedyClient({ config: () => ({ baseUrl, user: 'ana', password: 'clave' }), fetch });
  await remedy.check();
  clock = 1000;   // el token de Remedy ha caducado
  assert.equal((await remedy.check()).ok, true);
  assert.equal(calls.login, 2);
});

test('cambiar de usuario o de URL en la configuración vuelve a entrar', async (t) => {
  const baseUrl = await fake(t);
  let cfg = { baseUrl, user: 'ana', password: 'clave' };
  const { calls, fetch } = counting();
  const remedy = createRemedyClient({ config: () => cfg, fetch });
  await remedy.check();
  cfg = { ...cfg, user: 'luis', password: 'otra' };
  await assert.rejects(remedy.check(), (e) => e.status === 403 && /no tienes permiso: No access to form \(HPD:IncidentInterface\) · ARERR 353/.test(e.message));
  assert.equal(calls.login, 2);
});

test('los rechazos de Remedy llegan con su texto y lo que puede hacer la persona', async (t) => {
  const baseUrl = await fake(t);
  const client = (user, password) => createRemedyClient({ config: () => ({ baseUrl, user, password }) });
  await assert.rejects(client('ana', 'mala').check(), (e) => e.status === 401 && /usuario o la contraseña.*Authentication failed \(ana\) · ARERR 623/.test(e.message));
  await assert.rejects(createRemedyClient({ config: () => ({ baseUrl, user: '', password: '' }) }).check(), (e) => e.status === 400 && /Falta configurar Remedy/.test(e.message));
});

test('sin llegar a Remedy (URL mala, sin VPN o el falso parado): lo dice con la URL', async () => {
  const down = createRemedyClient({ config: () => ({ baseUrl: 'http://127.0.0.1:1', user: 'ana', password: 'clave' }) });
  await assert.rejects(down.check(), (e) => e.status === 503 && /No se llega a Remedy en http:\/\/127\.0\.0\.1:1/.test(e.message));
});

test('explain: un error de Remedy de servidor sale como 503 y uno desconocido, con su texto', () => {
  assert.equal(explain({ remedy: 'Caído', status: 500 }, 'u').status, 503);
  assert.equal(explain({ remedy: 'Mal', status: 400 }, 'u').message, 'Remedy: Mal');
  assert.equal(explain(new Error('raro'), 'u').message, 'Remedy: raro');
});

test('cambiar campos de una incidencia por su número; un rechazo de Remedy llega con su texto', async (t) => {
  const baseUrl = await fake(t);
  const remedy = createRemedyClient({ config: () => ({ baseUrl, user: 'ana', password: 'clave' }) });
  await remedy.updateIncident('INC000000900001', { Status: 'In Progress', Assignee: 'Ana López' });
  const [inc] = await remedy.search('HPD:IncidentInterface', `'Incident Number' = "INC000000900001"`);
  assert.deepEqual([inc.Status, inc.Assignee], ['In Progress', 'Ana López']);
  await assert.rejects(remedy.updateIncident('INC000000900002', { Status: 'In Progress' }), (e) => e.status === 400 && /Required field cannot be blank \(Assignee\) · ARERR 326/.test(e.message));
  await assert.rejects(remedy.updateIncident('INC9', { Assignee: 'x' }), (e) => e.status === 404 && /no tiene la incidencia INC9/.test(e.message));
  const reader = createRemedyClient({ config: () => ({ baseUrl, user: 'luis', password: 'otra' }) });
  await assert.rejects(reader.updateIncident('INC000000900001', { Assignee: 'x' }), (e) => e.status === 403);
});

test('buscar pidiendo solo unos campos', async (t) => {
  const baseUrl = await fake(t);
  const remedy = createRemedyClient({ config: () => ({ baseUrl, user: 'ana', password: 'clave' }) });
  const [inc] = await remedy.search('HPD:IncidentInterface', `'Incident Number' = "INC000000900001"`, { fields: ['Incident Number', 'Status'] });
  assert.deepEqual(inc, { 'Incident Number': 'INC000000900001', Status: 'Assigned' });
});
