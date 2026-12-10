import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { crearRepositorio } from '../repositorio.js';
import { LOTE_DE_BORRADO } from '../constantes-repositorio.js';
import { ficheros, filaDelGrupo, guardar, sitio, todas } from './ayudantes-repositorio.js';

test('alta, igual, más antigua y más reciente: sin duplicados', () => {
  const s = sitio(), repo = s.abrir();
  assert.deepEqual(guardar(repo, filaDelGrupo(), filaDelGrupo({ INCIDENTNUMBER: 'INC2' })), { inserted: 2, updated: 0, unchanged: 0, kept: 0 });
  assert.deepEqual(guardar(repo, filaDelGrupo(), filaDelGrupo({ INCIDENTNUMBER: 'INC2', STATUS: 'CLOSED', LASTMODIFIEDDATE: '2026-02-01 00:00:00' })), { inserted: 0, updated: 0, unchanged: 1, kept: 1 });
  assert.deepEqual(guardar(repo, filaDelGrupo({ STATUS: 'CLOSED', LASTMODIFIEDDATE: '2026-03-02 00:00:00' })), { inserted: 0, updated: 1, unchanged: 0, kept: 0 });
  assert.deepEqual(todas(repo).map((r) => [r.INCIDENTNUMBER, r.STATUS]), [['INC1', 'CLOSED'], ['INC2', 'ASSIGNED']]);
  s.fin();
});

test('misma fecha de modificación pero otro contenido: se actualiza', () => {
  const s = sitio(), repo = s.abrir();
  guardar(repo, filaDelGrupo());
  assert.equal(guardar(repo, filaDelGrupo({ STATUS: 'IN_PROGRESS' })).updated, 1);
  assert.equal(todas(repo)[0].STATUS, 'IN_PROGRESS');
  s.fin();
});

test('LASTUPDATE_BBDD: cuándo la tocó SIA, aparte de LASTMODIFIEDDATE; solo cambia si se toca', () => {
  const s = sitio();
  let reloj = new Date('2026-10-14T08:00:00Z');
  const repo = s.abrir(() => reloj);
  guardar(repo, filaDelGrupo());
  reloj = new Date('2026-10-15T08:00:00Z');
  guardar(repo, filaDelGrupo());
  assert.equal(todas(repo)[0].LASTUPDATE_BBDD, '2026-10-14T08:00:00.000Z');
  guardar(repo, filaDelGrupo({ LASTMODIFIEDDATE: '2026-03-05 00:00:00' }));
  const [r] = todas(repo);
  assert.deepEqual([r.LASTUPDATE_BBDD, r.LASTMODIFIEDDATE], ['2026-10-15T08:00:00.000Z', '2026-03-05 00:00:00']);
  s.fin();
});

test('AUDIT_DETAIL y WORKLOG_DETAIL se guardan enteros y abiertos por fecha', () => {
  const s = sitio(), repo = s.abrir();
  const audit = '2026-03-01 10:00:00.000 - ana - Status: ASSIGNED → IN_PROGRESS | 2026-03-02 10:00:00.000 - ana - Status: IN_PROGRESS → CLOSED';
  const worklog = '2026-03-01 10:30:00.000 - ana - Revisado';
  guardar(repo, filaDelGrupo({ AUDIT_DETAIL: audit, WORKLOG_DETAIL: worklog }));
  const [r] = todas(repo);
  assert.deepEqual([r.AUDIT_DETAIL, r.WORKLOG_DETAIL], [audit, worklog]);
  assert.deepEqual(s.sql("SELECT incident, at, new_value FROM audit_events WHERE field = 'Status' AND at >= '2026-03-02' ORDER BY at"),
    [{ incident: 'INC1', at: '2026-03-02 10:00:00.000', new_value: 'CLOSED' }]);
  assert.deepEqual(s.sql('SELECT who, text FROM worklog_entries'), [{ who: 'ana', text: 'Revisado' }]);
  guardar(repo, filaDelGrupo({ LASTMODIFIEDDATE: '2026-03-09 00:00:00', AUDIT_DETAIL: audit.split(' | ')[0] }));
  assert.equal(s.sql('SELECT COUNT(*) AS n FROM audit_events')[0].n, 1);
  s.fin();
});

test('se guarda en el fichero y se recupera al reabrir; varios años se acumulan', () => {
  const s = sitio(), primero = s.abrir();
  guardar(primero, filaDelGrupo({ REPORTEDDATE: '2026-03-01 09:00:00' }));
  primero.cerrar();
  const otra = s.abrir();
  guardar(otra, filaDelGrupo({ INCIDENTNUMBER: 'INC2', REPORTEDDATE: '2025-06-01 09:00:00' }));
  assert.deepEqual(todas(otra).map((r) => [r.INCIDENTNUMBER, r.REPORTEDDATE.slice(0, 4)]), [['INC1', '2026'], ['INC2', '2025']]);
  assert.deepEqual(ficheros(s.dir), ['x.sqlite']);
  s.fin();
});

test('un fichero .tmp de una carga cortada con el motor anterior se descarta', () => {
  const s = sitio();
  fs.writeFileSync(`${s.fichero}.tmp`, '');
  s.abrir();
  assert.deepEqual(ficheros(s.dir), ['x.sqlite']);
  s.fin();
});

test('una base de antes de contar los cambios de equipo gana sus columnas sin perder sus tickets', () => {
  const s = sitio(), vieja = new DatabaseSync(s.fichero);
  vieja.exec("CREATE TABLE jira_tickets (key TEXT PRIMARY KEY, created TEXT, resolved TEXT, status TEXT, found INTEGER NOT NULL, fetched TEXT); INSERT INTO jira_tickets VALUES ('SGA-1', '', '', 'Open', 1, '2026-01-01')");
  vieja.close();
  const t = s.abrir().ticketsDeJira().get('SGA-1');
  assert.deepEqual([t.status, t.moves, t.team, t.hops], ['Open', null, null, null]);
  s.fin();
});

test('un CSV con columnas nuevas las añade (las de fechas y grupo, con índice) sin perder lo guardado; las que faltan salen vacías', () => {
  const s = sitio(), primero = s.abrir();
  guardar(primero, filaDelGrupo());
  primero.cerrar();
  const repo = s.abrir();
  guardar(repo, filaDelGrupo({ INCIDENTNUMBER: 'INC2', EXTRA: 'x' }));
  assert.deepEqual(todas(repo).map((r) => [r.INCIDENTNUMBER, r.EXTRA]), [['INC1', ''], ['INC2', 'x']]);
  assert.deepEqual(s.sql("SELECT name FROM sqlite_master WHERE type = 'index' AND name LIKE 'incidents_%' ORDER BY name").map((i) => i.name), ['incidents_ASSIGNEDGROUP', 'incidents_LASTRESOLUTIONDATE', 'incidents_REPORTEDDATE']);
  s.fin();
});

test('deshacer: no queda nada de la carga a medias', () => {
  const s = sitio(), repo = s.abrir();
  guardar(repo, filaDelGrupo());
  const t = repo.empezar();
  t.guardar(filaDelGrupo({ INCIDENTNUMBER: 'INC9' }));
  t.guardar(filaDelGrupo({ STATUS: 'CLOSED', LASTMODIFIEDDATE: '2026-04-01 00:00:00' }));
  t.deshacer();
  assert.deepEqual(todas(repo).map((x) => [x.INCIDENTNUMBER, x.STATUS]), [['INC1', 'ASSIGNED']]);
  s.fin();
});

test('la primera fila dice si son los datos de la consulta: si no, 400 y no se guarda nada', () => {
  const s = sitio(), repo = s.abrir(), t = repo.empezar();
  assert.throws(() => t.guardar({ A: '1' }), (e) => e.status === 400 && /La consulta de incidencias no trae INCIDENTNUMBER/.test(e.message));
  t.deshacer();
  assert.equal(repo.cuantas(), 0);
  s.fin();
});

test('solo se guarda el grupo: la de otro grupo no entra y la que sale del grupo se quita, y cuenta en quitadas', () => {
  const s = sitio(), repo = s.abrir();
  guardar(repo, filaDelGrupo(), filaDelGrupo({ INCIDENTNUMBER: 'INC2' }));
  const t = repo.empezar();
  t.guardar(filaDelGrupo({ INCIDENTNUMBER: 'INC3', ASSIGNEDGROUP: 'OTRO GRUPO' }));
  t.guardar(filaDelGrupo({ ASSIGNEDGROUP: ' OTRO GRUPO ' }));
  t.guardar(filaDelGrupo({ INCIDENTNUMBER: 'INC2', ASSIGNEDGROUP: '  AYS SOPORTE  ' }));
  assert.deepEqual([t.leidas, t.quitadas], [3, 1]);
  t.confirmar();
  assert.deepEqual(todas(repo).map((r) => r.INCIDENTNUMBER), ['INC2']);
  s.fin();
});

test('una fila sin número de incidencia no se guarda ni se quita, pero se lee', () => {
  const s = sitio(), repo = s.abrir(), t = repo.empezar();
  t.guardar(filaDelGrupo({ INCIDENTNUMBER: '' }));
  t.guardar(filaDelGrupo({ INCIDENTNUMBER: '', ASSIGNEDGROUP: 'OTRO' }));
  assert.deepEqual([t.leidas, t.quitadas, t.confirmar()], [2, 0, { inserted: 0, updated: 0, unchanged: 0, kept: 0 }]);
  assert.equal(repo.cuantas(), 0);
  s.fin();
});

test('cuantas: cuántas incidencias hay guardadas', () => {
  const s = sitio(), repo = s.abrir();
  assert.equal(repo.cuantas(), 0);
  guardar(repo, filaDelGrupo(), filaDelGrupo({ INCIDENTNUMBER: 'INC2' }));
  assert.equal(repo.cuantas(), 2);
  s.fin();
});

test('extremos: la apertura más antigua y la última modificación; las fechas que no lo son no cuentan; vacío, null', () => {
  const s = sitio(), repo = s.abrir();
  assert.deepEqual(repo.extremos(), { first: null, last: null });
  guardar(repo, filaDelGrupo(), filaDelGrupo({ INCIDENTNUMBER: 'INC2', REPORTEDDATE: '2025-12-31 23:00:00.000', LASTMODIFIEDDATE: '2026-04-02 08:00:00.000' }),
    filaDelGrupo({ INCIDENTNUMBER: 'INC3', REPORTEDDATE: '', LASTMODIFIEDDATE: '' }));
  assert.deepEqual(repo.extremos(), { first: '2025-12-31 23:00:00.000', last: '2026-04-02 08:00:00.000' });
  s.fin();
});

test('extremos sin ninguna fecha válida guardada: null', () => {
  const s = sitio(), repo = s.abrir();
  guardar(repo, filaDelGrupo({ REPORTEDDATE: 'ayer', LASTMODIFIEDDATE: '' }));
  assert.deepEqual(repo.extremos(), { first: null, last: null });
  s.fin();
});

test('primerAno: el año de la primera apertura del grupo; sin nada cargado o sin fechas, null', () => {
  const s = sitio(), repo = s.abrir();
  assert.equal(repo.primerAno('AYS SOPORTE'), null);
  guardar(repo, filaDelGrupo({ REPORTEDDATE: '' }));
  assert.equal(repo.primerAno('AYS SOPORTE'), null);
  guardar(repo, filaDelGrupo({ LASTMODIFIEDDATE: '2026-03-02 10:00:00' }), filaDelGrupo({ INCIDENTNUMBER: 'INC2', REPORTEDDATE: '2025-12-31 23:00:00' }));
  assert.deepEqual([repo.primerAno('AYS SOPORTE'), repo.primerAno('OTRO')], [2025, null]);
  s.fin();
});

test('cuantasDelInforme: del grupo y sin avisos automáticos; 0 si aún no hay nada cargado', () => {
  const s = sitio(), repo = s.abrir();
  assert.equal(repo.cuantasDelInforme('AYS SOPORTE'), 0);
  guardar(repo, filaDelGrupo({ TAGS: '' }), filaDelGrupo({ INCIDENTNUMBER: 'INC2', TAGS: 'SISUINC' }), filaDelGrupo({ INCIDENTNUMBER: 'INC3', TAGS: 'AUTOTEC' }));
  assert.deepEqual([repo.cuantasDelInforme('AYS SOPORTE'), repo.cuantasDelInforme('OTRO')], [2, 0]);
  s.fin();
});

test('Jira: lo traído y lo que no conoce, con cuándo; pedido otra vez sin historial, se queda lo que ya se sabía', () => {
  const s = sitio(), repo = s.abrir();
  assert.equal(repo.ultimaDeJira(), null);
  const ticket = { key: 'SGA-1', created: '2026-02-01 11:00:00', resolved: '', status: 'Open' };
  repo.guardarJira({ found: [{ ...ticket, moves: 2, team: 'N2 Imagen', hops: [['A', 'B']] }], missing: ['NO-1'] });
  repo.guardarJira({ found: [{ ...ticket, resolved: '2026-02-02 11:00:00', status: 'Closed', moves: null }], missing: [] });
  const t = repo.ticketsDeJira().get('SGA-1'), no = repo.ticketsDeJira().get('NO-1');
  assert.deepEqual([t.resolved, t.status, t.moves, t.team, t.hops, t.found], ['2026-02-02 11:00:00', 'Closed', 2, 'N2 Imagen', '[["A","B"]]', 1]);
  assert.deepEqual([no.found, no.moves, repo.ultimaDeJira()], [0, null, '2026-10-14T08:00:00.000Z']);
  s.fin();
});

test('Jira: si algo falla al guardar, no entra nada de esa vez', () => {
  const s = sitio(), repo = s.abrir();
  assert.throws(() => repo.guardarJira({ found: [{ key: 'A-1', created: '', resolved: '', status: '' }, { key: 'B-1', created: '', resolved: '', status: '', hops: [1n] }], missing: [] }));
  assert.equal(repo.ticketsDeJira().size, 0);
  s.fin();
});

test('borrarTodo: por lotes, con el avance, y deja la base vacía, también sin tickets de Jira', async () => {
  const s = sitio(), repo = s.abrir();
  guardar(repo, ...Array.from({ length: LOTE_DE_BORRADO + 1 }, (_, n) => filaDelGrupo({ INCIDENTNUMBER: `INC${n}` })));
  repo.guardarJira({ found: [{ key: 'SGA-1', created: '', resolved: '', status: '' }], missing: [] });
  const vistos = [];
  await repo.borrarTodo((hechas, total) => vistos.push([hechas, total]));
  assert.deepEqual([vistos, repo.cuantas(), repo.ticketsDeJira().size], [[[LOTE_DE_BORRADO, LOTE_DE_BORRADO + 1], [LOTE_DE_BORRADO + 1, LOTE_DE_BORRADO + 1]], 0, 0]);
  s.fin();
});

test('borrarTodo de una base vacía: no avisa de nada', async () => {
  const s = sitio(), repo = s.abrir(), vistos = [];
  await repo.borrarTodo((hechas, total) => vistos.push([hechas, total]));
  assert.deepEqual(vistos, []);
  s.fin();
});

test('sin reloj, la hora de verdad', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-repo-')), repo = crearRepositorio({ DatabaseSync, fichero: path.join(dir, 'x.sqlite'), fs, ahora: () => new Date() });
  guardar(repo, filaDelGrupo());
  assert.match(todas(repo)[0].LASTUPDATE_BBDD, /^\d{4}-\d\d-\d\dT/);
  repo.cerrar();
  fs.rmSync(dir, { recursive: true });
});

test('Jira: cero cambios de equipo y un equipo vacío se guardan tal cual, no como desconocidos', () => {
  const s = sitio(), repo = s.abrir();
  repo.guardarJira({ found: [{ key: 'SGA-1', created: '', resolved: '', status: 'Open', moves: 0, team: '' }], missing: [] });
  const t = repo.ticketsDeJira().get('SGA-1');
  assert.deepEqual([t.moves, t.team], [0, '']);
  s.fin();
});
