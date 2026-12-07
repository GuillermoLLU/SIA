import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createHandler } from './http.js';
import { createRemedy, INCIDENT, WORKLOG, AUDIT } from './remedy.js';
import { createSessions } from './sessions.js';
import { seedOf } from './seed.js';
import { DEMO_ROWS } from './demo.js';

const USERS = { escritura: { password: 'e', access: 'write' }, lectura: { password: 'l', access: 'read' }, nadie: { password: 'n', access: 'none' } };

// El Remedy falso de verdad, por red, con las incidencias de prueba
const start = async (t) => {
  let saved = 0;
  const handler = createHandler({ remedy: createRemedy(seedOf(DEMO_ROWS)), sessions: createSessions({ users: USERS }), save: () => { saved++; } });
  const server = http.createServer(handler);
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const login = async (username, password) => {
    const res = await fetch(`${base}/api/jwt/login`, { method: 'POST', body: new URLSearchParams({ username, password }) });
    return { status: res.status, token: await res.text() };
  };
  const api = async (token, method, route, values) => {
    const res = await fetch(`${base}/api/arsys/v1/entry/${route}`, {
      method, headers: { Authorization: `AR-JWT ${token}`, 'Content-Type': 'application/json' }, body: values && JSON.stringify({ values }),
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null, location: res.headers.get('location') };
  };
  return { base, login, api, saved: () => saved };
};
const form = encodeURIComponent;
const q = (s) => `q=${encodeURIComponent(s)}`;

test('el flujo por la API REST: entrar, buscar, leer, pasar a Pendiente con su ticket y dejar una nota', async (t) => {
  const { login, api, saved } = await start(t);
  const { status, token } = await login('escritura', 'e');
  assert.equal(status, 200);

  const list = await api(token, 'GET', `${form(INCIDENT)}?${q(`'Status' < "Resolved" AND 'Assigned Group' = "AYS SOPORTE"`)}&fields=values(Request ID,Incident Number,Status)&sort=Incident Number.asc`);
  assert.equal(list.status, 200);
  assert.deepEqual(list.body.entries.map((e) => e.values.Status), ['Assigned', 'Assigned', 'In Progress', 'Pending']);
  const { 'Request ID': id } = list.body.entries[2].values;
  assert.match(list.body.entries[2]._links.self[0].href, new RegExp(`/api/arsys/v1/entry/HPD%3AIncidentInterface/${id}$`));

  const put = await api(token, 'PUT', `${form(INCIDENT)}/${id}`, { Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd', 'Vendor Ticket Number': 'ITD: SISUPAC-1234' });
  assert.equal(put.status, 204);
  const one = await api(token, 'GET', `${form(INCIDENT)}/${id}?fields=values(Status,Status_Reason,Vendor Ticket Number,Last Modified By)`);
  assert.deepEqual(one.body.values, { Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd', 'Vendor Ticket Number': 'ITD: SISUPAC-1234', 'Last Modified By': 'escritura' });

  const number = 'INC000000900003';
  const post = await api(token, 'POST', form(WORKLOG), { 'Incident Number': number, 'Detailed Description': '[ESCALADO] SISUPAC-1234', 'View Access': 'Internal' });
  assert.equal(post.status, 201);
  assert.match(post.location, /\/api\/arsys\/v1\/entry\/HPD%3AWorkLog\/WLG\d{12}$/);
  const audit = await api(token, 'GET', `${form(AUDIT)}?${q(`'Incident Number' = "${number}" AND 'User' = "escritura"`)}`);
  assert.deepEqual(audit.body.entries.map((e) => e.values['Fields Changed']), ['Status', 'Status_Reason', 'Vendor Ticket Number']);
  assert.equal(saved(), 2);
});

test('los rechazos salen como en Remedy: estado HTTP y la lista de mensajes ARERR', async (t) => {
  const { login, api, saved } = await start(t);
  assert.equal((await login('escritura', 'mala')).status, 401);
  const noToken = await api('nada', 'GET', form(INCIDENT));
  assert.equal(noToken.status, 401);
  assert.deepEqual(noToken.body, [{ messageType: 'ERROR', messageNumber: 623, messageText: 'Authentication failed', messageAppendedText: null }]);

  const reader = (await login('lectura', 'l')).token;
  assert.equal((await api(reader, 'GET', form(INCIDENT))).body.entries.length, 5);
  const denied = await api(reader, 'POST', form(WORKLOG), { 'Incident Number': 'INC000000900001', 'Detailed Description': 'x' });
  assert.equal(denied.status, 403);
  assert.equal(denied.body[0].messageNumber, 353);

  const nobody = (await login('nadie', 'n')).token;
  assert.equal((await api(nobody, 'GET', `${form(INCIDENT)}?${q(`'Incident Number' = "INC000000900001"`)}`)).status, 403);

  const writer = (await login('escritura', 'e')).token;
  assert.equal((await api(writer, 'GET', `${form(INCIDENT)}/000000000000999`)).status, 404);
  assert.equal((await api(writer, 'PUT', `${form(INCIDENT)}/000000000000001`, { Status: 'Pending' })).body[0].messageNumber, 326);
  assert.equal(saved(), 0);
});

test('cerrar la sesión invalida el token; un cuerpo sin values es un 400', async (t) => {
  const { base, login, api } = await start(t);
  const { token } = await login('escritura', 'e');
  assert.equal((await api(token, 'PUT', `${form(INCIDENT)}/000000000000001`, undefined)).status, 400);
  assert.equal((await fetch(`${base}/api/jwt/logout`, { method: 'POST', headers: { Authorization: `AR-JWT ${token}` } })).status, 204);
  assert.equal((await api(token, 'GET', form(INCIDENT))).status, 401);
  assert.equal((await fetch(`${base}/otra/ruta`)).status, 404);
});
