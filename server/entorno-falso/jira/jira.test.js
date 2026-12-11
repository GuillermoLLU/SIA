import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { parseJql } from './jql.js';
import { createJira, jiraDate } from './jira.js';
import { createHandler } from './http.js';
import { keysOf, cleanIssue, copyJira } from './copy.js';

const W = { name: 'escritura', displayName: 'Escritura', access: 'write' };
const R = { name: 'lectura', access: 'read' };
const N = { name: 'nadie', access: 'none' };
const OPEN = { id: '1', name: 'Abierta', statusCategory: { key: 'new' } };
const WORK = { id: '3', name: 'En curso', statusCategory: { key: 'indeterminate' } };
const DONE = { id: '6', name: 'Resuelta', statusCategory: { key: 'done' } };
const issue = (id, key, status, extra = {}) => ({
  id, key,
  fields: { summary: `Resumen ${key}`, description: `Desc ${key}`, status, project: { key: key.split('-')[0], name: key.split('-')[0] }, issuetype: { name: 'Incidencia' },
    priority: { name: 'High' }, created: '2026-11-01T10:00:00.000+0100', updated: '2026-11-02T10:00:00.000+0100', labels: [], comment: { comments: [], total: 0, maxResults: 0, startAt: 0 }, ...extra },
  changelog: { histories: [{ id: 'h1', author: { name: 'x' }, created: '2026-11-01T11:00:00.000+0100', items: [{ field: 'status', from: '1', fromString: 'Abierta', to: status.id, toString: status.name }] }] },
});
const data = () => ({
  issues: [issue('10', 'PROJA-7', WORK), issue('11', 'PROJA-9', DONE, { resolution: { name: 'Done' }, resolutiondate: '2026-11-03T10:00:00.000+0100' }), issue('12', 'PROJB-3', OPEN, { summary: 'Lentitud en packing' })],
  aliases: { 'OLD-1': 'PROJA-7' }, names: { summary: 'Resumen' },
});
const NOW = new Date('2026-12-07T09:30:00Z');

test('JQL: AND, in, not in, ~ y ORDER BY; lo que no entiende, con el mensaje de Jira', () => {
  assert.deepEqual(parseJql('key in (A-1, "B-2") AND status != Resuelta ORDER BY created DESC'), {
    where: [{ field: 'key', op: 'in', values: ['A-1', 'B-2'] }, { field: 'status', op: '!=', values: ['Resuelta'] }], order: [{ field: 'created', desc: true }],
  });
  assert.deepEqual(parseJql('project not in (X) and summary ~ "lento"').where.map((c) => c.op), ['not in', '~']);
  assert.throws(() => parseJql('foo = 1'), /Field 'foo' does not exist/);
  assert.throws(() => parseJql('key = A-1 OR key = A-2'), /only AND/);
  assert.throws(() => parseJql('status ~ x'), /operator '~' is not supported/);
});

test('leer un ticket: los campos pedidos, su historial con expand, y el movido de proyecto por su clave vieja', () => {
  const jira = createJira(data());
  const got = jira.get(R, 'PROJA-7', { fields: 'summary,status', expand: 'changelog' });
  assert.deepEqual(Object.keys(got.fields), ['summary', 'status']);
  assert.equal(got.changelog.total, 1);
  assert.equal(jira.get(R, 'old-1', {}).key, 'PROJA-7');
  assert.throws(() => jira.get(R, 'NOPE-1', {}), (e) => e.status === 404 && e.body.errorMessages[0] === 'Issue Does Not Exist');
  assert.throws(() => jira.get(N, 'PROJA-7', {}), (e) => e.status === 403);
});

test('buscar: por claves (con validateQuery=warn, una que no existe se avisa), por texto, ordenado y por páginas', () => {
  const jira = createJira(data());
  const found = jira.search(R, { jql: 'key in (PROJA-7, PROJA-9, NOPE-1)', validate: 'warn', fields: 'status' });
  assert.deepEqual([found.total, found.issues.map((i) => i.key), found.warningMessages], [2, ['PROJA-9', 'PROJA-7'], ["An issue with key 'NOPE-1' does not exist for field 'key'."]]);
  assert.throws(() => jira.search(R, { jql: 'key = NOPE-1' }), (e) => e.status === 400);
  assert.deepEqual(jira.search(R, { jql: 'key = OLD-1' }).issues.map((i) => i.key), ['PROJA-7']);
  assert.deepEqual(jira.search(R, { jql: 'text ~ packing' }).issues.map((i) => i.key), ['PROJB-3']);
  assert.deepEqual(jira.search(R, { jql: 'project = PROJA ORDER BY key ASC', startAt: 1, maxResults: 1 }).issues.map((i) => i.key), ['PROJA-9']);
});

test('escribir: comentario, transición (a uno terminado, con resolución), edición y ticket nuevo; con lectura, no', () => {
  const d = data();
  const jira = createJira(d, { now: () => NOW });
  assert.throws(() => jira.addComment(R, 'PROJA-7', 'hola'), (e) => e.status === 403);
  assert.throws(() => jira.addComment(W, 'PROJA-7', ' '), (e) => e.status === 400 && !!e.body.errors.comment);
  const c = jira.addComment(W, 'PROJA-7', 'Revisado desde SIA');
  assert.deepEqual([c.author.name, c.created, jira.comments(R, 'PROJA-7').total], ['escritura', jiraDate(NOW), 1]);

  const names = jira.transitions(R, 'PROJA-7').transitions.map((t) => t.name);
  assert.deepEqual(names, ['Abierta', 'Resuelta']);
  jira.transition(W, 'PROJA-7', 't-Resuelta');
  const done = d.issues[0];
  assert.deepEqual([done.fields.status.name, done.fields.resolution.name, done.fields.resolutiondate], ['Resuelta', 'Done', jiraDate(NOW)]);
  assert.deepEqual(done.changelog.histories.at(-1).items.map((i) => [i.field, i.toString]), [['status', 'Resuelta'], ['resolution', 'Done']]);
  jira.transition(W, 'PROJA-7', 't-En curso');
  assert.equal(done.fields.resolution, null, 'reabierta, sin resolución');
  assert.throws(() => jira.transition(W, 'PROJA-7', 't-En curso'), (e) => e.status === 400);

  jira.update(W, 'PROJA-7', { summary: 'Nuevo', labels: ['sia'] });
  assert.equal(done.fields.summary, 'Nuevo');
  assert.throws(() => jira.update(W, 'PROJA-7', { status: 'x' }), (e) => !!e.body.errors.status);

  assert.throws(() => jira.create(W, { project: { key: 'ZZZ' }, summary: 'x', issuetype: { name: 'Incidencia' } }), (e) => !!e.body.errors.project);
  const created = jira.create(W, { project: { key: 'PROJA' }, summary: 'Escalado de SIA', issuetype: { name: 'Incidencia' } });
  assert.deepEqual(created, { id: '13', key: 'PROJA-10' });
  assert.equal(jira.get(R, 'PROJA-10', {}).fields.status.name, 'Abierta', 'con el primer estado de su proyecto');
});

test('la copia: todas las claves del número de proveedor, sin enlaces ni correos del Jira real; los movidos, con alias', async () => {
  assert.deepEqual(keysOf(['ITD: SISUPAC-9211; SISUARCH-1130', 'ITS: TEC ITSMECOM-5970182', 'via correo / INC000028012262', 'UTF-8', 'SISUPAC-9211', null]),
    ['SISUPAC-9211', 'SISUARCH-1130', 'ITSMECOM-5970182']);
  const raw = { id: 5, key: 'B-2', self: 'https://real/x', fields: { assignee: { name: 'p', emailAddress: 'p@x', avatarUrls: {}, self: 'u' }, status: { name: 'Abierta', iconUrl: 'i' } } };
  assert.deepEqual(cleanIssue(raw), { id: '5', key: 'B-2', fields: { assignee: { name: 'p' }, status: { name: 'Abierta' } }, changelog: { histories: [] } });
  const seen = [];
  const fetch = async (url, { headers }) => {
    seen.push([url.split('/issue/')[1].split('?')[0], headers.Authorization]);
    const key = decodeURIComponent(url.split('/issue/')[1].split('?')[0]);
    if (key === 'A-1') return { ok: true, status: 200, json: async () => ({ id: 1, key: 'B-2', fields: {}, names: { summary: 'Resumen' } }) };
    return { ok: false, status: 404 };
  };
  const { data: copy, missing } = await copyJira({ keys: ['A-1', 'C-3'], baseUrl: 'https://real/jira/', token: 't', fetch });
  assert.deepEqual([copy.issues.map((i) => i.key), copy.aliases, copy.names, missing], [['B-2'], { 'A-1': 'B-2' }, { summary: 'Resumen' }, ['C-3']]);
  assert.deepEqual(seen[0], ['A-1', 'Bearer t']);
  await assert.rejects(copyJira({ keys: ['A-1'], baseUrl: 'x', token: 't', fetch: async () => ({ ok: false, status: 401 }) }), /rechazado el token/);
});

test('por red, como la API REST v2: token Bearer, buscar, leer, comentar, transicionar, crear y la página del ticket', async (t) => {
  let saved = 0;
  const server = http.createServer(createHandler({ jira: createJira(data()), tokens: { escritura: W, lectura: R }, save: () => { saved++; } }));
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const api = async (method, route, body, token = 'escritura') => {
    const res = await fetch(`${base}/rest/api/2/${route}`, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  };
  assert.equal((await api('GET', 'myself', null, null)).status, 401);
  assert.equal((await api('GET', 'myself', null, 'otro')).status, 401);
  assert.equal((await api('GET', 'myself')).body.name, 'escritura');
  // como lo pide SIA en Métricas (metrics/jira.js)
  const s = await api('GET', `search?jql=${encodeURIComponent('key in (PROJA-7,NOPE-1)')}&fields=created,resolutiondate,status&maxResults=2&validateQuery=warn&expand=changelog`);
  assert.deepEqual([s.status, s.body.issues.map((i) => i.key), Object.keys(s.body.issues[0].fields), !!s.body.issues[0].changelog], [200, ['PROJA-7'], ['created', 'resolutiondate', 'status'], true]);
  assert.match(s.body.issues[0].self, /\/rest\/api\/2\/issue\/10$/);
  assert.equal((await api('POST', 'search', { jql: 'project = PROJB', fields: ['summary'] })).body.issues[0].fields.summary, 'Lentitud en packing');
  assert.equal((await api('GET', 'issue/OLD-1?fields=summary')).body.key, 'PROJA-7');
  assert.equal((await api('GET', 'issue/NOPE-1')).status, 404);
  assert.equal((await api('POST', 'issue/PROJA-7/comment', { body: 'x' }, 'lectura')).status, 403);
  assert.equal((await api('POST', 'issue/PROJA-7/comment', { body: 'Desde SIA' })).status, 201);
  const tr = (await api('GET', 'issue/PROJA-7/transitions')).body.transitions.find((x) => x.name === 'Resuelta');
  assert.equal((await api('POST', 'issue/PROJA-7/transitions', { transition: { id: tr.id } })).status, 204);
  assert.equal((await api('PUT', 'issue/PROJA-7', { fields: { summary: 'Otro' } })).status, 204);
  const created = await api('POST', 'issue', { fields: { project: { key: 'PROJB' }, summary: 'Nuevo', issuetype: { name: 'Incidencia' } } });
  assert.deepEqual([created.status, created.body.key], [201, 'PROJB-4']);
  assert.equal(saved, 4);
  const pageRes = await fetch(`${base}/browse/PROJA-7`);
  const html = await pageRes.text();
  assert.equal(pageRes.status, 200);
  assert.match(html, /PROJA-7 · Otro/);
  assert.match(html, /Desde SIA/);
  assert.equal((await fetch(`${base}/browse/NOPE-1`)).status, 404);
});

test('la página del ticket: simular al equipo (cambiar el estado, que en uno terminado lo resuelve, y comentar)', async (t) => {
  let saved = 0;
  const d = data();
  const server = http.createServer(createHandler({ jira: createJira(d), tokens: { escritura: W }, save: () => { saved++; } }));
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = (path, form) => fetch(base + path, { method: 'POST', body: new URLSearchParams(form), redirect: 'manual' });
  const html = await (await fetch(base + '/browse/PROJA-7')).text();
  assert.ok(html.includes('action="/browse/PROJA-7/transition"'));
  assert.ok(html.includes('Resuelta (terminado: se resuelve)'));
  const moved = await post('/browse/PROJA-7/transition', { to: 't-Resuelta' });
  assert.equal(moved.status, 303);
  assert.ok(moved.headers.get('location').startsWith('/browse/PROJA-7?hecho='));
  assert.deepEqual([d.issues[0].fields.status.name, d.issues[0].fields.resolution?.name, d.issues[0].changelog.histories.at(-1).author.name], ['Resuelta', 'Done', 'desarrollo']);
  assert.equal((await post('/browse/PROJA-7/comment', { body: 'Desplegado el parche' })).status, 303);
  assert.equal(d.issues[0].fields.comment.comments.at(-1).author.displayName, 'Equipo de desarrollo (Jira falso)');
  assert.equal(saved, 2);
  // lo que comenta SIA (con su token) se marca
  await fetch(base + '/rest/api/2/issue/PROJA-7/comment', { method: 'POST', headers: { Authorization: 'Bearer escritura', 'Content-Type': 'application/json' }, body: JSON.stringify({ body: 'Reclamación de soporte por INC1: ¿algo?' }) });
  const after = await (await fetch(base + '/browse/PROJA-7')).text();
  assert.ok(after.indexOf('Reclamación de soporte') < after.indexOf('Desplegado el parche'), 'el más reciente primero');
  assert.match(after, /desde SIA/);
  // resuelto, el comentario de cierre es el último del equipo, aunque SIA haya comentado después; solo hay uno
  assert.match(after, /<div class="c cierre"><b>Equipo de desarrollo \(Jira falso\)<\/b> <span class="st cierre" data-cierre>Comentario de cierre<\/span> <span class="meta">[^<]*<\/span><pre>Desplegado el parche<\/pre>/);
  assert.equal(after.split('data-cierre').length, 2);
  const bad = await post('/browse/PROJA-7/transition', { to: 't-Resuelta' });
  assert.equal(bad.status, 400, 'al mismo estado, no');
  // abierto otra vez, no hay comentario de cierre
  await post('/browse/PROJA-7/transition', { to: 't-Abierta' });
  assert.doesNotMatch(await (await fetch(base + '/browse/PROJA-7')).text(), /data-cierre/);
});

test('un estado sin categoría (solo en los historiales) se deduce por su nombre: pasar a «Resolved» lo resuelve, y lo que ya pasó se repara', () => {
  const d = data();
  // «Resolved» solo sale en el historial de PROJB-3; PROJA-9 ya está en él sin categoría ni fecha
  d.issues[2].changelog.histories.push({ id: 'h9', author: { name: 'x' }, created: '2026-11-05T09:00:00.000+0100', items: [{ field: 'status', from: '1', fromString: 'Abierta', to: '9', toString: 'Resolved' }] });
  d.issues[1].fields.status = { id: '9', name: 'Resolved' };
  d.issues[1].fields.resolution = null;
  d.issues[1].fields.resolutiondate = null;
  d.issues[1].changelog.histories.push({ id: 'h8', author: { name: 'x' }, created: '2026-11-06T10:00:00.000+0100', items: [{ field: 'status', from: '3', fromString: 'En curso', to: '9', toString: 'Resolved' }] });
  const jira = createJira(d, { now: () => NOW });
  assert.deepEqual([d.issues[1].fields.status.statusCategory, d.issues[1].fields.resolutiondate], [{ key: 'done' }, '2026-11-06T10:00:00.000+0100'], 'reparado al arrancar');
  jira.transition(W, 'PROJA-7', 't-Resolved');
  assert.deepEqual([d.issues[0].fields.resolution?.name, d.issues[0].fields.resolutiondate], ['Done', jiraDate(NOW)]);
});
