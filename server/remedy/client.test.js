import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRemedyClient, explain } from './client.js';

const USERS = { ana: { password: 'clave', access: 'write' }, luis: { password: 'otra', access: 'none' } };
const INCIDENTS = [
  { 'Request ID': '000000000000001', 'Incident Number': 'INC000000900001', Status: 'Assigned', Assignee: '' },
  { 'Request ID': '000000000000002', 'Incident Number': 'INC000000900002', Status: 'Assigned', Assignee: '' },
];
const rejection = (res, status, messageText, messageAppendedText, messageNumber) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify([{ messageText, messageAppendedText, messageNumber }]));
};
const bodyOf = (req) => new Promise((ok) => { let b = ''; req.on('data', (d) => { b += d; }); req.on('end', () => ok(b)); });

// Un Remedy de prueba por red, que habla como la API REST de Helix: entrar con usuario y contraseña da un token que
// caduca a los ttl ms; con él se buscan (q y fields) y se cambian incidencias
const fake = async (t, { now = () => 0, ttl = 1000, created = [] } = {}) => {
  const incidents = INCIDENTS.map((i) => ({ ...i }));
  const tokens = new Map();
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://remedy.test');
    const body = await bodyOf(req);
    if (req.method === 'POST' && url.pathname === '/api/jwt/login') {
      const form = new URLSearchParams(body);
      const user = form.get('username');
      if (USERS[user]?.password !== form.get('password')) return rejection(res, 401, 'Authentication failed', user, 623);
      const token = `t${tokens.size + 1}`;
      tokens.set(token, { user, at: now() });
      return res.end(token);
    }
    const session = tokens.get(String(req.headers.authorization).replace('AR-JWT ', ''));
    if (!session || now() - session.at >= ttl) return rejection(res, 401, 'Token expired');
    const [form, id] = url.pathname.replace('/api/arsys/v1/entry/', '').split('/').map(decodeURIComponent);
    if (USERS[session.user].access === 'none') return rejection(res, 403, 'No access to form', form, 353);
    if (req.method === 'GET') {
      const number = /'Incident Number' = "([^"]*)"/.exec(url.searchParams.get('q') || '')?.[1];
      const fields = /^values\((.*)\)$/.exec(url.searchParams.get('fields') || '')?.[1].split(',');
      const pick = (i) => (fields ? Object.fromEntries(fields.map((f) => [f, i[f]])) : i);
      return res.end(JSON.stringify({ entries: incidents.filter((i) => !number || i['Incident Number'] === number).map((i) => ({ values: pick(i) })) }));
    }
    if (req.method === 'POST') { created.push([form, JSON.parse(body).values]); res.writeHead(201); return res.end(); }
    const incident = incidents.find((i) => i['Request ID'] === id);
    const changed = { ...incident, ...JSON.parse(body).values };
    if (changed.Status === 'In Progress' && !changed.Assignee) return rejection(res, 400, 'Required field cannot be blank', 'Assignee', 326);
    Object.assign(incident, changed);
    return res.end();
  });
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

test('sin llegar a Remedy (URL mala o sin VPN): lo dice con la URL', async () => {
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
  assert.ok((await remedy.search('HPD:IncidentInterface', '', { fields: ['Incident Number'] })).length > 0, 'sin consulta, todas');
});

test('la conexión configurada, o null si falta algo', () => {
  assert.equal(createRemedyClient({ config: () => ({ baseUrl: 'http://r', user: 'ana', password: 'p' }) }).connection(), 'http://r · ana');
  assert.deepEqual(['', 'u', 'p'].map((falta) => createRemedyClient({ config: () => ({ baseUrl: 'http://r', user: 'ana', password: 'p', ...{ '': { baseUrl: '' }, u: { user: '' }, p: { password: '' } }[falta] }) }).connection()), [null, null, null]);
});

test('añadir una nota de trabajo y relacionar una incidencia como hija de otra', async (t) => {
  const created = [];
  const baseUrl = await fake(t, { created });
  const remedy = createRemedyClient({ config: () => ({ baseUrl, user: 'ana', password: 'clave' }) });
  await remedy.addWorklog('INC000000900001', { 'Detailed Description': 'Nota', 'View Access': 'Internal' });
  await remedy.relate('INC000000900002', 'INC000000900001');
  assert.deepEqual(created, [
    ['HPD:WorkLog', { 'Detailed Description': 'Nota', 'View Access': 'Internal', 'Incident Number': 'INC000000900001' }],
    ['HPD:Associations', { 'Request ID01': 'INC000000900002', 'Request ID02': 'INC000000900001', 'Association Type01': 'Duplicate of' }],
  ]);
});

// Remedy sin red: cada petición, la respuesta que toque (la primera, la del login)
const answering = (...replies) => {
  const urls = [];
  return { urls, fetch: async (url) => { urls.push(String(url)); return replies.shift(); } };
};
const client = (fetch) => createRemedyClient({ config: () => ({ baseUrl: 'http://r', user: 'ana', password: 'p' }), fetch });

test('un rechazo sin el texto de Remedy sale con su estado HTTP; con texto, solo lo que trae', async () => {
  const cases = [['no es JSON', 'Remedy: HTTP 400'], ['{}', 'Remedy: HTTP 400'], ['[{}]', 'Remedy: HTTP 400'], ['[{"messageText":"Solo"}]', 'Remedy: Solo']];
  for (const [body, message] of cases) {
    await assert.rejects(client(answering(new Response(body, { status: 400 })).fetch).check(), (e) => e.message === message);
  }
  assert.equal(explain({}, 'u').message, 'Remedy: error desconocido');
});

test('buscar sin consulta ni campos pide el formulario entero; sin entradas, ninguna', async () => {
  const { urls, fetch } = answering(new Response('token'), new Response('{}'), new Response(''));
  const remedy = client(fetch);
  assert.deepEqual(await remedy.search('HPD:WorkLog', ''), []);
  assert.deepEqual(await remedy.search('HPD:WorkLog', ''), []);
  assert.deepEqual(urls.slice(1), ['http://r/api/arsys/v1/entry/HPD%3AWorkLog', 'http://r/api/arsys/v1/entry/HPD%3AWorkLog']);
});
