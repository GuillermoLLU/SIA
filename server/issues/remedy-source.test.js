import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRemedySource } from './remedy-source.js';
import { createRemedyClient } from '../remedy/client.js';
import { createHandler } from '../entorno-falso/remedy/http.js';
import { createRemedy } from '../entorno-falso/remedy/remedy.js';
import { createSessions } from '../entorno-falso/remedy/sessions.js';
import { seedOf } from '../entorno-falso/remedy/seed.js';
import { DEMO_ROWS } from '../entorno-falso/remedy/demo.js';

const NOW = new Date('2026-12-05T10:00:00Z');
const CSV = { load: () => ({ taken: 'csv', issues: [{ id: 'DEL-CSV' }] }), importCsv: async (chunks, name) => ({ file: name }) };

// SIA leyendo del Remedy falso de verdad, por red, con las incidencias de prueba
const setup = async (t, { clock = { t: NOW.getTime() }, log = () => {} } = {}) => {
  const fake = createRemedy(seedOf(DEMO_ROWS));
  const server = http.createServer(createHandler({ remedy: fake, sessions: createSessions({ users: { ana: { password: 'clave', access: 'write' } } }), save: () => {} }));
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  t.after(() => server.close());
  const cfg = { baseUrl: `http://127.0.0.1:${server.address().port}`, user: 'ana', password: 'clave' };
  const settings = { current: cfg };
  const remedy = createRemedyClient({ config: () => settings.current });
  const source = createRemedySource({ csv: CSV, remedy, now: () => new Date(clock.t), log });
  return { source, fake, settings, cfg, clock, ana: { login: 'ana', access: 'write' } };
};

test('con Remedy configurado, las issues salen de Remedy con sus notas y su historial, y la foto es de ahora', async (t) => {
  const { source } = await setup(t);
  await source.fresh();
  const { taken, issues } = source.load();
  assert.equal(taken, NOW.toISOString());
  assert.deepEqual(issues.map((i) => [i.id, i.status]), [
    ['INC000000900001', 'ASSIGNED'], ['INC000000900002', 'ASSIGNED'], ['INC000000900003', 'IN_PROGRESS'],
    ['INC000000900004', 'PENDING'], ['INC000000900005', 'RESOLVED'],
  ]);
  const pending = issues.find((i) => i.id === 'INC000000900004');
  assert.deepEqual([pending.center, pending.reason, pending.vendorTicket, pending.sisu], ['900104', 'Third Party Vendor Action Reqd', 'SISUPAC-9001', false]);
  assert.deepEqual(pending.worklog.map((n) => n.text), ['[ANALISIS] Falla la consulta al servicio de stock.', '[ESCALADO] Escalado a desarrollo en SISUPAC-9001.']);
  assert.deepEqual(pending.changes.map(([, from, to]) => [from, to]), [['Assigned', 'In Progress'], ['In Progress', 'Pending']], 'como en el CSV: por orden');
  assert.equal(issues.find((i) => i.id === 'INC000000900002').sisu, true);
});

test('la foto vale 5 minutos: después, o al cambiar la conexión, se vuelve a leer', async (t) => {
  const { source, fake, clock, ana, settings, cfg } = await setup(t);
  await source.fresh();
  fake.update(ana, 'HPD:IncidentInterface', '000000000000001', { Assignee: 'Bea' });
  clock.t += 4 * 60000;
  await source.fresh();
  assert.equal(source.load().issues[0].assignee, '', 'aún la de antes');
  clock.t += 60000;
  await source.fresh();
  assert.equal(source.load().issues[0].assignee, 'Bea');
  settings.current = { ...cfg, user: 'otra' };
  assert.deepEqual(source.load(), { taken: null, issues: [] }, 'otra conexión: aún sin foto');
});

test('dos lecturas a la vez esperan a la misma', async (t) => {
  const { source } = await setup(t);
  await Promise.all([source.fresh(), source.fresh()]);
  assert.equal(source.load().issues.length, 5);
});

test('si Remedy falla sin foto, llega el error; con foto de esa conexión, se sigue con ella', async (t) => {
  const logs = [];
  const { source, settings, cfg, clock } = await setup(t, { log: (m) => logs.push(m) });
  settings.current = { ...cfg, password: 'mala' };
  await assert.rejects(source.fresh(), (e) => e.status === 401);
  settings.current = cfg;
  await source.fresh();
  settings.current = { ...cfg, password: 'mala' };   // misma URL y usuario: misma conexión
  clock.t += 10 * 60000;
  await source.fresh();
  assert.equal(source.load().issues.length, 5);
  assert.match(logs[0], /no se pudo leer Remedy, sigue la foto anterior/);
});

test('sin Remedy configurado, la foto del CSV de siempre, y cargar un CSV va a ella', async (t) => {
  const { source, settings } = await setup(t);
  settings.current = { baseUrl: '', user: '', password: '' };
  await source.fresh();
  assert.deepEqual(source.load(), CSV.load());
  assert.deepEqual(await source.importCsv([], 'a.csv'), { file: 'a.csv' });
});

test('con Remedy configurado, cargar un CSV se rechaza después de leerlo entero', async (t) => {
  const { source } = await setup(t);
  let read = 0;
  const chunks = (async function* () { yield 'a'; read++; yield 'b'; read++; })();
  await assert.rejects(source.importCsv(chunks, 'a.csv'), (e) => e.status === 409 && /salen de Remedy/.test(e.message));
  assert.equal(read, 2);
});

test('write: cambia la incidencia en Remedy y la siguiente lectura ya lo trae; sin Remedy, no escribe', async (t) => {
  const { source, settings } = await setup(t);
  await source.fresh();
  assert.equal(await source.write('INC000000900001', { Status: 'In Progress', Assignee: 'Ana López' }), true);
  await source.fresh();
  const inc = source.load().issues.find((i) => i.id === 'INC000000900001');
  assert.deepEqual([inc.status, inc.assignee], ['IN_PROGRESS', 'Ana López']);
  settings.current = { baseUrl: '', user: '', password: '' };
  assert.equal(await source.write('INC000000900002', { Assignee: 'x' }), false);
});

test('note: añade la nota de trabajo en Remedy y la siguiente lectura ya la trae', async (t) => {
  const { source } = await setup(t);
  await source.fresh();
  assert.equal(await source.note('INC000000900001', { 'Detailed Description': '[ANALISIS] Desde SIA', 'View Access': 'Internal' }), true);
  await source.fresh();
  assert.deepEqual(source.load().issues.find((i) => i.id === 'INC000000900001').worklog.map((n) => [n.who, n.text]), [['ana', '[ANALISIS] Desde SIA']]);
});

test('catalogs: los dos catálogos de Remedy como filas, leídos una vez por hora y conexión; sin Remedy, null', async (t) => {
  const { source, settings, clock } = await setup(t);
  const catalog = await source.catalogs();
  assert.deepEqual(catalog.product, [['AYS SGA', 'Almacén', 'Expediciones', '']]);
  assert.equal(catalog.operational.length, 29, 'las categorías operacionales de Remedy');
  assert.deepEqual(catalog.operational.find((r) => r[0] === 'TAREA PROGRAMADA'), ['TAREA PROGRAMADA'], 'una sola categoría');
  clock.t += 30 * 60000;
  assert.equal(await source.catalogs(), catalog, 'la misma, sin volver a leer');
  settings.current = { baseUrl: '', user: '', password: '' };
  assert.equal(await source.catalogs(), null);
});

test('relate: enlaza en Remedy la hija con su padre y la siguiente lectura trae la familia; sin Remedy, no', async (t) => {
  const { source, settings } = await setup(t);
  await source.fresh();
  assert.equal(await source.relate('INC000000900002', 'INC000000900001'), true);
  await source.fresh();
  const find = (id) => source.load().issues.find((i) => i.id === id);
  assert.equal(find('INC000000900002').parent, 'INC000000900001');
  assert.deepEqual(find('INC000000900001').children, ['INC000000900002']);
  assert.ok(find('INC000000900002').changes, 'y su historial sigue');
  settings.current = { baseUrl: '', user: '', password: '' };
  assert.equal(await source.relate('INC000000900003', 'INC000000900001'), false);
});

test('relations: las relaciones de Remedy ahora, sin la caché de la foto; sin Remedy, null', async (t) => {
  const { source, fake, ana, settings } = await setup(t);
  await source.fresh();
  fake.create(ana, 'HPD:Associations', { 'Request ID01': 'INC000000900002', 'Request ID02': 'INC000000900001', 'Association Type01': 'Duplicate of' });
  assert.equal(source.load().issues.find((i) => i.id === 'INC000000900002').parent, '', 'la foto, aún sin ella');
  const rels = await source.relations(['INC000000900001', 'INC000000900002', 'INC000000900003']);
  assert.deepEqual([...rels], [
    ['INC000000900001', { parent: '', children: ['INC000000900002'] }],
    ['INC000000900002', { parent: 'INC000000900001', children: [] }],
    ['INC000000900003', { parent: '', children: [] }],
  ]);
  settings.current = { baseUrl: '', user: '', password: '' };
  assert.equal(await source.relations(['INC000000900001']), null);
});

test('resolved: las resueltas y cerradas del periodo, de Remedy y como issues; por periodo y 5 minutos; sin Remedy, null', async (t) => {
  const { source, settings, clock } = await setup(t);
  const week = await source.resolved(7);
  assert.deepEqual(week.map((i) => [i.id, i.status]), [['INC000000900005', 'RESOLVED']], 'la foto no hace falta: de Remedy');
  assert.equal(await source.resolved(7), week, 'la misma, sin volver a leer');
  clock.t += 5 * 60000;
  assert.notEqual(await source.resolved(7), week, 'pasados 5 minutos, se vuelve a leer');
  settings.current = { baseUrl: '', user: '', password: '' };
  assert.equal(await source.resolved(7), null);
});

test('incidents: unas incidencias por su número, de Remedy ahora; las que no existen no vienen', async (t) => {
  const { source } = await setup(t);
  const found = await source.incidents(['INC000000900005', 'INC9']);
  assert.deepEqual([...found.keys()], ['INC000000900005']);
  assert.equal(found.get('INC000000900005').status, 'RESOLVED');
  assert.deepEqual([...(await source.incidents([]))], []);
});
