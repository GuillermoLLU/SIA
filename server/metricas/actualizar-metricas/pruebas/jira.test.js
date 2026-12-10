import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearJira } from '../jira.js';
import { enHoraDeMadrid } from '../ayudantes-hora-de-madrid.js';
import { explicar, trozos } from '../ayudantes-jira.js';
import { saltosDe } from '../ayudantes-saltos.js';
import { LOTE } from '../constantes-jira.js';
import { configuracionDeJira, fetchFalso } from './ayudantes-jira.js';
import { SIN_HISTORIAL } from './constantes.js';

test('enHoraDeMadrid: la hora de Jira, en hora de Madrid y sin zona, como las de Remedy', () => {
  assert.equal(enHoraDeMadrid('2026-02-03T10:15:30.000+0100'), '2026-02-03 10:15:30');
  assert.equal(enHoraDeMadrid('2026-07-03T08:00:00.000+0000'), '2026-07-03 10:00:00');
  assert.deepEqual([enHoraDeMadrid(null), enHoraDeMadrid('no es fecha')], ['', '']);
});

test('tickets: por lotes, con el token, y las claves que Jira no conoce como no encontradas', async () => {
  const claves = Array.from({ length: LOTE + 1 }, (_, n) => `SGA-${n + 1}`);
  const fetch = fetchFalso({ 'SGA-1': { created: '2026-02-03T10:00:00.000+0100', resolutiondate: null, status: { name: 'Open' }, customfield_18260: { name: 'jsdsoportecourier', displayName: 'N2 Courier Support' } } });
  const vistos = [];
  const { found, missing } = await crearJira({ configuracion: configuracionDeJira, fetch }).tickets(claves, { conHistorial: new Set(), alAvanzar: (n) => vistos.push(n) });
  assert.equal(fetch.urls.length, 2 + LOTE, 'dos lotes y, una a una, las que no salieron');
  assert.ok(fetch.urls[0].url.startsWith('https://jira.example.com/jira/rest/api/2/search?jql='));
  assert.ok(fetch.urls[0].url.includes('validateQuery=warn'));
  assert.ok(fetch.urls[0].url.includes('fields=created,resolutiondate,status,customfield_18260'), 'con su equipo asignado');
  assert.equal(fetch.urls[0].auth, 'Bearer tok');
  assert.deepEqual(vistos, [LOTE, LOTE + 1]);
  assert.deepEqual(found, [{ key: 'SGA-1', created: '2026-02-03 10:00:00', resolved: '', status: 'Open', team: 'N2 Courier Support', moves: null, hops: null }]);
  assert.equal(missing.length, LOTE);
});

test('el equipo sin nombre visible se queda con su nombre; sin equipo, vacío', async () => {
  const fetch = fetchFalso({ 'A-1': { status: { name: 'Open' }, customfield_18260: { name: 'interno' } }, 'A-2': {} });
  const { found } = await crearJira({ configuracion: configuracionDeJira, fetch }).tickets(['A-1', 'A-2'], SIN_HISTORIAL);
  assert.deepEqual(found.map((t) => [t.key, t.team, t.status]), [['A-1', 'interno', 'Open'], ['A-2', '', '']]);
});

test('un ticket movido de proyecto: la búsqueda lo da con su clave nueva; pedido solo, se guarda con la que tienen las incidencias', async () => {
  const fetch = fetchFalso({ 'SISUSTOCKG-7': { created: '2026-02-03T10:00:00.000+0100', resolutiondate: '2026-02-04T10:00:00.000+0100', status: { name: 'Cerrada' } } }, 200, { 'SISUSTOCK-7': 'SISUSTOCKG-7' });
  const { found, missing } = await crearJira({ configuracion: configuracionDeJira, fetch }).tickets(['SISUSTOCK-7', 'REJ-6'], SIN_HISTORIAL);
  assert.deepEqual(found.map((t) => t.key).sort(), ['SISUSTOCK-7', 'SISUSTOCKG-7']);
  assert.deepEqual(missing, ['REJ-6']);
});

test('sin configurar: 400 con lo que hay que hacer; token rechazado o un fallo al pedir uno solo: lo dice', async () => {
  await assert.rejects(crearJira({ configuracion: () => ({ baseUrl: '', token: '' }), fetch: fetchFalso({}) }).tickets(['A-1'], SIN_HISTORIAL), (e) => e.status === 400 && /Credenciales → Jira/.test(e.message));
  await assert.rejects(crearJira({ configuracion: () => ({ baseUrl: 'https://j', token: '' }), fetch: fetchFalso({}) }).tickets(['A-1'], SIN_HISTORIAL), (e) => e.status === 400);
  await assert.rejects(crearJira({ configuracion: configuracionDeJira, fetch: fetchFalso({}, 401) }).tickets(['A-1'], SIN_HISTORIAL), /rechazado el token/);
  const uno = async (url) => (url.includes('/issue/') ? { ok: false, status: 500, json: async () => ({}) } : { ok: true, status: 200, json: async () => ({}) });
  await assert.rejects(crearJira({ configuracion: configuracionDeJira, fetch: uno }).tickets(['A-1'], SIN_HISTORIAL), (e) => e.status === 503 && e.message === 'Jira: HTTP 500');
});

test('explicar: el token rechazado, sin llegar a Jira y lo demás', () => {
  assert.match(explicar({ status: 403 }).message, /rechazado el token/);
  assert.match(explicar({ message: 'fetch failed', cause: { code: 'ECONNREFUSED' } }).message, /No se llega a Jira/);
  assert.equal(explicar({ message: 'raro' }).message, 'Jira: raro');
  assert.equal(explicar({}).message, 'Jira: error desconocido');
});

test('saltosDe: de qué equipo a cuál; sin historial o sin cambios, ninguno', () => {
  const historial = { histories: [{ items: [{ field: 'Equipo Asignado', fromString: 'Soporte Courier', toString: 'Desarrollo Courier' }] }, { items: [{ field: 'project', fromString: 'AP-Sisu', toString: 'MT-Sisu' }] }, {}] };
  assert.deepEqual(saltosDe(historial), [['Soporte Courier', 'Desarrollo Courier'], ['AP-Sisu', 'MT-Sisu']]);
  assert.deepEqual([saltosDe(null), saltosDe({})], [[], []]);
  assert.deepEqual(saltosDe({ histories: [{ items: [{ field: 'project', fromString: null, toString: null }] }] }), [['', '']]);
});

test('cuenta los cambios de proyecto y de equipo de uno a otro; ponerle equipo por primera vez, no', () => {
  const h = (...items) => ({ histories: [{ items }] });
  assert.equal(saltosDe(h({ field: 'Key', fromString: 'SISUSTOCK-5200', toString: 'SISUSTOCKG-3384' }, { field: 'project', fromString: 'AP-Sisu Stock', toString: 'MT-Sisu Stock Gest' })).length, 1);
  assert.equal(saltosDe(h({ field: 'Equipos Logística', fromString: null, toString: 'Talos' }, { field: 'Plans Equipos Logística', fromString: null, toString: 'Talos' })).length, 0);
  assert.equal(saltosDe(h({ field: 'Equipo', fromString: 'Talos', toString: 'Talos' })).length, 0);
  assert.equal(saltosDe(h({ field: 'assignee', fromString: 'ana', toString: 'luis' }, { field: 'status', fromString: 'Open', toString: 'Closed' })).length, 0);
  assert.equal(saltosDe(h({ fromString: 'a', toString: 'b' })).length, 0);
});

test('con historial solo las claves que se piden así; sin él, moves null (no se sabe)', async () => {
  const changelog = { histories: [{ items: [{ field: 'Equipo Asignado', fromString: 'A', toString: 'B' }] }] };
  const fetch = fetchFalso({ 'A-1': { created: '2026-02-03T10:00:00.000+0100', status: { name: 'Open' }, changelog }, 'A-2': { created: '2026-02-03T10:00:00.000+0100', status: { name: 'Open' }, changelog } });
  const { found } = await crearJira({ configuracion: configuracionDeJira, fetch }).tickets(['A-1', 'A-2'], { conHistorial: new Set(['A-1']), alAvanzar: () => {} });
  assert.deepEqual(found.map((t) => [t.key, t.moves, t.hops]).sort(), [['A-1', 1, [['A', 'B']]], ['A-2', null, null]]);
  assert.deepEqual(fetch.urls.map((u) => u.url.includes('expand=changelog')), [true, false]);
});

test('pedidas una a una con historial: lo traen', async () => {
  const changelog = { histories: [{ items: [{ field: 'project', fromString: 'X', toString: 'Y' }] }] };
  const fetch = fetchFalso({ 'B-2': { status: { name: 'Open' }, changelog } }, 200, { 'A-1': 'B-2' });
  const { found } = await crearJira({ configuracion: configuracionDeJira, fetch }).tickets(['A-1'], { conHistorial: new Set(['A-1']), alAvanzar: () => {} });
  assert.deepEqual(found.find((t) => t.key === 'A-1').hops, [['X', 'Y']]);
});

test('trozos: de tantos en tantos, el último con lo que queda', () => {
  assert.deepEqual([trozos([1, 2, 3], 2), trozos([], 2)], [[[1, 2], [3]], []]);
});
