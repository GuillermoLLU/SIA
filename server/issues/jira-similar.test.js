import test from 'node:test';
import assert from 'node:assert/strict';
import { keywordsOf, jqlOf, ticketOf, createJiraSimilar, LIMIT, reviewJql } from './jira-similar.js';

const ISSUE = { id: 'INC000099990003', center: '100814', text: 'TALLER REOP JAPON ECOM ONLINE RETURNS',
  notes: 'Incidencia de prueba para revisar Escalar. El centro reporta lentitud en las lecturas de RFID en SISU Backstock.' };
const CONFIG = () => ({ baseUrl: 'https://jira.example.com/jira/', token: 't0k' });

test('las palabras del problema: tras « - » y lo que escribe el centro, sin relleno ni el nombre del centro', () => {
  assert.deepEqual(keywordsOf(ISSUE), ['lentitud', 'lecturas', 'rfid']);
  assert.deepEqual(keywordsOf({ text: 'ECOM ZARA MX 329 - Cajas paradas en packing', notes: '' }), ['cajas', 'paradas', 'packing']);
  assert.deepEqual(keywordsOf({ text: 'ECOM ZARA', notes: '' }), []);
});

test('la consulta: escalados de soporte abiertos de los proyectos dados, del mismo centro o con las mismas palabras', () => {
  assert.equal(jqlOf({ projects: ['SISUBCKSTK', 'ITSMECOM'], center: '100814', words: ['lentitud', 'rfid'] }),
    'project in (SISUBCKSTK, ITSMECOM) AND statusCategory != Done AND created >= -90d AND reporter in (emilianosab, conchibg, ricardoeb, javiered, juanmfl, ramonfa, javiergsanch, rubenmu, mariopv, josemsseg, ivanbor, alejandrocsanm, israelhc, augustognv, emiliojrs, elvismt, javiervgon, yolandaglo, kyriamg, annero, maurorp, carlabaz, pablomfp) AND ((labels = SIGLO_INC AND issuetype = 1) OR (project = ITSMECOM AND issuetype = Incidente)) AND (summary ~ "100814" OR text ~ "lentitud rfid") ORDER BY updated DESC');
  assert.match(jqlOf({ projects: ['ERA'], center: '', words: ['x"y'] }), /AND \(text ~ "xy"\) ORDER/);   // sin centro; sin comillas sueltas
  assert.equal(jqlOf({ projects: [], center: '100814', words: [] }), null);
  assert.equal(jqlOf({ projects: ['ERA'], center: 'abc', words: [] }), null);
});

const jiraIssue = (key, summary, extra = {}) => ({ key, fields: { summary, status: { name: 'En Curso' }, priority: { name: 'A (Muy Importante)' },
  created: '2026-11-20T10:15:30.000+0100', updated: '2026-12-01T09:00:00.000+0100', description: 'Lecturas RFID lentas', comment: { comments: [] }, ...extra } });

test('cada ticket, con por qué ha salido; primero el mismo centro, luego el mismo módulo y las palabras', () => {
  const t = ticketOf(jiraIssue('SISUBCKSTK-1', 'INC1 - 100814 High TALLER REOP JAPON - lentitud rfid', { comment: { comments: [{ author: { displayName: 'Dev' }, created: '2026-12-02T08:00:00.000+0100', body: 'Mirando' }] } }),
    { center: '100814', near: ['SISUBCKSTK'], words: ['lentitud', 'lecturas', 'rfid'], waiting: [{ id: 'INC2', center: '100814' }] });
  assert.deepEqual(t.why, ['Mismo centro', 'Mismo módulo', 'Resumen parecido (lentitud, lecturas, rfid)']);
  assert.deepEqual([t.ticket, t.project, t.state, t.priority, t.since, t.moved, t.issues], ['SISUBCKSTK-1', 'SISUBCKSTK', 'En Curso', 'A (Muy Importante)', '2026-11-20 10:15', '2026-12-01 09:00', 1]);
  assert.deepEqual(t.comment, { by: 'Dev', at: '2026-12-02 08:00', text: 'Mirando' });
  assert.equal(ticketOf(jiraIssue('ITSMECOM-9', 'otra cosa', { description: '', customfield_18260: { name: 'jsdsoportereturns' } }), { center: '1', near: [], words: ['rfid'], waiting: [] }).team, 'jsdsoportereturns');
});

test('SOLO LECTURA: una única llamada, un GET a la búsqueda de Jira, con el token de la persona', async () => {
  const calls = [];
  const fetch = async (url, opts) => { calls.push({ url, opts }); return { ok: true, json: async () => ({ issues: [
    jiraIssue('SISUARCH-1130', '100497 High ECOM ZARA CHINA - Lentitud en sisu packing', { description: '' }),
    jiraIssue('SISUARCH-825', '100814 High TALLER REOP JAPON - SKU incorrecto SISU', { description: '' }),
  ] }) }; };
  const found = await createJiraSimilar({ config: CONFIG, fetch }).similar(ISSUE, { projects: ['SISUARCH', 'BAD project'], near: [] });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].opts.method, 'GET');
  assert.equal(calls[0].opts.body, undefined);
  assert.equal(calls[0].opts.headers.Authorization, 'Bearer t0k');
  assert.match(calls[0].url, /^https:\/\/jira\.example\.com\/jira\/rest\/api\/2\/search\?jql=/);
  assert.match(decodeURIComponent(calls[0].url), /project in \(SISUARCH\) AND/, 'solo proyectos válidos');
  assert.deepEqual(found.map((t) => t.ticket), ['SISUARCH-825', 'SISUARCH-1130'], 'el del mismo centro, primero');
  assert.equal('score' in found[0], false);
});

test('sin Jira configurado, o si Jira falla, un error que la persona entiende', async () => {
  await assert.rejects(createJiraSimilar({ config: () => ({ baseUrl: '', token: '' }) }).similar(ISSUE, { projects: ['ERA'] }), { status: 400, message: /Credenciales → Jira/ });
  const failing = (status) => createJiraSimilar({ config: CONFIG, fetch: async () => ({ ok: false, status }) }).similar(ISSUE, { projects: ['ERA'] });
  await assert.rejects(failing(401), /rechazado el token/);
  await assert.rejects(createJiraSimilar({ config: CONFIG, fetch: async () => { throw Object.assign(new Error('fetch failed'), { cause: { code: 'ENOTFOUND' } }); } }).similar(ISSUE, { projects: ['ERA'] }), /VPN/);
  assert.equal(LIMIT, 8);
});

test('segunda revisión: lo abierto en el proyecto (incidencias), de todos los centros, del equipo en ITSMECOM; solo un GET', async () => {
  assert.equal(reviewJql({ project: 'SISUBCKSTK' }), 'project = SISUBCKSTK AND statusCategory != Done AND created >= -90d AND reporter in (emilianosab, conchibg, ricardoeb, javiered, juanmfl, ramonfa, javiergsanch, rubenmu, mariopv, josemsseg, ivanbor, alejandrocsanm, israelhc, augustognv, emiliojrs, elvismt, javiervgon, yolandaglo, kyriamg, annero, maurorp, carlabaz, pablomfp) AND issuetype = 1 ORDER BY updated DESC');
  assert.equal(reviewJql({ project: 'SGAEWMSAP' }), 'project = SGAEWMSAP AND statusCategory != Done AND created >= -90d AND reporter in (emilianosab, conchibg, ricardoeb, javiered, juanmfl, ramonfa, javiergsanch, rubenmu, mariopv, josemsseg, ivanbor, alejandrocsanm, israelhc, augustognv, emiliojrs, elvismt, javiervgon, yolandaglo, kyriamg, annero, maurorp, carlabaz, pablomfp) AND issuetype = 1 ORDER BY updated DESC');
  assert.equal(reviewJql({ project: 'ITSMECOM', team: 'jsdsoportereturns' }),
    'project = ITSMECOM AND statusCategory != Done AND created >= -90d AND reporter in (emilianosab, conchibg, ricardoeb, javiered, juanmfl, ramonfa, javiergsanch, rubenmu, mariopv, josemsseg, ivanbor, alejandrocsanm, israelhc, augustognv, emiliojrs, elvismt, javiervgon, yolandaglo, kyriamg, annero, maurorp, carlabaz, pablomfp) AND issuetype = Incidente AND cf[18260] = "jsdsoportereturns" ORDER BY updated DESC');
  assert.equal(reviewJql({ project: 'bad project' }), null);
  const calls = [];
  const fetch = async (url, opts) => { calls.push({ url, opts }); return { ok: true, json: async () => ({ issues: [jiraIssue('SISUBCKSTK-1', 'x', { description: '' })] }) }; };
  const got = await createJiraSimilar({ config: CONFIG, fetch }).review({ project: 'SISUBCKSTK' }, () => [{ id: 'INC1', center: '1' }]);
  assert.deepEqual([calls.length, calls[0].opts.method, calls[0].opts.body], [1, 'GET', undefined]);
  assert.match(calls[0].url, /maxResults=100/);
  assert.deepEqual([got[0].ticket, got[0].why, got[0].issues, 'score' in got[0]], ['SISUBCKSTK-1', [], 1, false]);
});

test('solo los Jira abiertos por el equipo: su informador, del equipo Indra (la lista de Métricas)', () => {
  for (const jql of [reviewJql({ project: 'SISUPAC' }), jqlOf({ projects: ['SISUPAC'], center: '100497', words: [] })]) {
    assert.match(jql, / AND reporter in \(emilianosab, [^)]*javiervgon[^)]*\) AND /);
    assert.match(jql, / AND created >= -90d AND /);   // y de los últimos tres meses
  }
});

test('el detalle de un escalado del seguimiento: un Jira por su clave, solo un GET; si no existe o la clave no vale, nada', async () => {
  const calls = [];
  const fetch = async (url, opts) => { calls.push({ url, opts }); return { ok: true, json: async () => ({ issues: url.includes('SISUPAC-1') ? [jiraIssue('SISUPAC-1', 'x')] : [] }) }; };
  const j = createJiraSimilar({ config: CONFIG, fetch });
  const t = await j.detail('SISUPAC-1', () => [{ id: 'INC1', center: '1' }]);
  assert.deepEqual([t.ticket, t.state, t.issues, t.why], ['SISUPAC-1', 'En Curso', 1, []]);
  assert.deepEqual([calls[0].opts.method, calls[0].opts.body, decodeURIComponent(calls[0].url).includes('jql=key = SISUPAC-1')], ['GET', undefined, true]);
  assert.equal(await j.detail('SISUPAC-2'), null);
  assert.equal(await j.detail('key = x OR 1=1'), null);
  assert.equal(calls.length, 2, 'la clave que no vale ni se pregunta');
});
