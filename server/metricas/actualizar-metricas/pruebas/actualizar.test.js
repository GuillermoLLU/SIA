import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { actualizarMetricas } from '../actualizar.js';
import { PRIMERA_CARGA } from '../constantes-consulta.js';
import { FORMATO } from '../../compartido/constantes.js';
import { LOTE_DEL_CALCULO, NOMBRE_DE_LA_COPIA } from '../../compartido/constantes-copia.js';
import { filaDeRemedy } from '../../compartido/pruebas/ayudantes.js';
import { INCIDENCIA } from '../../compartido/pruebas/constantes.js';
import { filasDelGrupo, filasQueSeQuedan, jiraFalso, snowflakeFalso, snowflakeSinTotal, vigilarElCalculo } from './ayudantes.js';
import { con } from './ayudantes.js';
import { ESCALADA, TICKET } from './constantes.js';

test('la primera actualización, con el repositorio vacío: todo desde la primera carga; calcula y guarda la copia', async (t) => {
  const snowflake = snowflakeFalso([INCIDENCIA]), d = con(t, snowflake);
  const { meta, counts, jira } = await actualizarMetricas(d);
  assert.deepEqual(snowflake.pedidas, [[PRIMERA_CARGA]]);
  assert.deepEqual({ ...meta, snapshot: undefined, first: undefined, last: undefined }, { format: FORMATO, file: 'Snowflake', start: 2026, group: 'AYS SOPORTE', rows: 1, total: 1,
    snapshot: undefined, first: undefined, last: undefined, generated: '2026-10-14T08:00:00.000Z', jira: { at: null, tickets: 0, message: '' } });
  assert.deepEqual([counts, jira], [{ inserted: 1, updated: 0, unchanged: 0, kept: 0 }, meta.jira]);
  assert.deepEqual((await d.copia.leer()).cols.id, [7]);
  assert.deepEqual(fs.readdirSync(d.carpeta).filter((f) => !/-(wal|shm)$/.test(f)).sort(), [NOMBRE_DE_LA_COPIA, 'incidencias.sqlite']);
});

test('las siguientes piden solo lo cambiado y aplican los criterios de siempre: nueva, más reciente, idéntica y más antigua', async (t) => {
  const otra = filaDeRemedy({ ...INCIDENCIA, INCIDENTNUMBER: 'INC000000000008', REPORTEDDATE: '2025-11-20 08:00:00.000', LASTMODIFIEDDATE: '2026-03-01 09:00:00.000' });
  const tercera = filaDeRemedy({ ...INCIDENCIA, INCIDENTNUMBER: 'INC000000000009', STATUS: 'ASSIGNED' });
  const snowflake = snowflakeFalso([INCIDENCIA, otra, tercera], [
    filaDeRemedy({ ...INCIDENCIA, INCIDENTNUMBER: 'INC000000000010', REPORTEDDATE: '2026-04-01 08:00:00.000', LASTMODIFIEDDATE: '2026-04-01 08:00:05.000' }),
    filaDeRemedy({ ...INCIDENCIA, STATUS: 'ASSIGNED', LASTMODIFIEDDATE: '2026-02-03 12:00:00.000' }),
    filaDeRemedy({ ...tercera, WORKLOG_DETAIL: '2026-02-01 12:00:00.000 - ana - Revisado' }),
    otra,
    filaDeRemedy({ ...otra, STATUS: 'IN_PROGRESS', LASTMODIFIEDDATE: '2026-02-15 00:00:00.000' }),
  ]);
  const d = con(t, snowflake);
  await actualizarMetricas(d);
  const { meta, counts } = await actualizarMetricas(d);
  assert.deepEqual(snowflake.pedidas[1], ['2025-11-20 08:00:00.000', '2026-03-01 03:00:00.000']);
  assert.deepEqual([counts, meta.start], [{ inserted: 1, updated: 2, unchanged: 1, kept: 1 }, 2025]);
  const datos = await d.copia.leer();
  assert.deepEqual(datos.cols.id, [7, 8, 9, 10]);
  assert.deepEqual([datos.dict.status[datos.cols.st[0]], datos.dict.status[datos.cols.st[1]]], ['ASSIGNED', 'CLOSED']);
});

test('el avance: preparar el conector, conectar, descargar (cuántas de cuántas) y calcular; al acabar, nada', async (t) => {
  const vistos = [], d = con(t, null);
  d.snowflake = { filas: async function* (sql, binds, { alConectar, alSaberCuantas }) {
    vistos.push({ ...d.carga.avance() });
    alConectar();
    vistos.push({ ...d.carga.avance() });
    alSaberCuantas(2);
    for (const fila of [INCIDENCIA, filaDeRemedy({ ...INCIDENCIA, INCIDENTNUMBER: 'INC000000000008' })]) {
      vistos.push({ ...d.carga.avance() });
      yield fila;
    }
  } };
  await actualizarMetricas(d);
  assert.deepEqual(vistos, [{ phase: 'prepare', done: 0, total: 0 }, { phase: 'connect', done: 0, total: 0 }, { phase: 'download', done: 0, total: 2 }, { phase: 'download', done: 1, total: 2 }]);
  assert.equal(d.carga.avance(), null);
});

test('el avance del cálculo y de Jira', async (t) => {
  const vistos = [], d = con(t, snowflakeFalso([ESCALADA]));
  d.jira = { tickets: async (claves, { alAvanzar }) => { vistos.push({ ...d.carga.avance() }); alAvanzar(claves.length); vistos.push({ ...d.carga.avance() }); return { found: [], missing: claves }; } };
  await actualizarMetricas(d);
  assert.deepEqual(vistos, [{ phase: 'jira', done: 0, total: 3 }, { phase: 'jira', done: 3, total: 3 }]);
});

test('cada actualización apunta en el registro cuánto tardó cada fase', async (t) => {
  const lineas = [];
  await actualizarMetricas(con(t, snowflakeFalso([INCIDENCIA]), { registrar: (l) => lineas.push(l) }));
  assert.equal(lineas.length, 1);
  assert.match(lineas[0], /^\[sia\] métricas actualizadas en \d+,\d s: conector \d+,\d s · conexión y consulta \d+,\d s · 1 incidencias de Snowflake \(1 nuevas, 0 actualizadas, 0 quitadas por salir del grupo\) en \d+,\d s · informe de 1 incidencias y Jira en \d+,\d s · 0 tickets de Jira$/);
});

test('una fuente que no dice cuántas filas llegan: en el registro, la consulta cuenta hasta lo guardado', async (t) => {
  const lineas = [];
  await actualizarMetricas(con(t, snowflakeSinTotal([INCIDENCIA]), { registrar: (l) => lineas.push(l) }));
  assert.match(lineas[0], / · conexión y consulta 0,0 s · 1 incidencias de Snowflake \(1 nuevas, 0 actualizadas, 0 quitadas por salir del grupo\) en 0,0 s · /);
});

test('mientras calcula, el avance cuenta lo que entra en el informe frente a todas las del grupo', async (t) => {
  const d = con(t, snowflakeFalso(filasDelGrupo(LOTE_DEL_CALCULO + 1)));
  const vigia = vigilarElCalculo(d.carga);
  await actualizarMetricas(d);
  vigia.acabado = true;
  assert.deepEqual(vigia.vistos[0], { phase: 'compute', done: LOTE_DEL_CALCULO, total: LOTE_DEL_CALCULO + 1 });
});

test('con un fallo de Jira, el registro lo dice en vez de los tickets', async (t) => {
  const lineas = [];
  await actualizarMetricas(con(t, snowflakeFalso([ESCALADA]), { jira: jiraFalso({}, new Error('Jira caído')), registrar: (l) => lineas.push(l) }));
  assert.match(lineas[0], / · Jira: Jira caído$/);
});

test('Jira: pide las claves de las incidencias y calcula los tiempos de escalado; la siguiente, solo las que seguían sin resolver', async (t) => {
  const jira = jiraFalso({ 'SGA-1': TICKET, 'SGA-2': { created: '2026-02-01 12:00:00', resolved: '', status: 'Open' } });
  const d = con(t, snowflakeFalso([ESCALADA], []), { jira });
  const { jira: meta } = await actualizarMetricas(d);
  assert.deepEqual(jira.pedidas[0].sort(), ['FINISHED-1', 'SGA-1', 'SGA-2']);
  assert.deepEqual(meta, { at: '2026-10-14T08:00:00.000Z', tickets: 2, message: '' });
  const { cols } = await d.copia.leer();
  assert.deepEqual([cols.the[0], cols.tes[0], cols.tcr[0], cols.tsr[0]], [60, 47 * 60, -1, -1]);
  assert.deepEqual([cols.hQ[0], cols.hI[0], cols.hPc[0], cols.hPo[0]], [60, 0, 0, 0]);
  await actualizarMetricas(d);
  assert.deepEqual(jira.pedidas[1], ['SGA-2'], 'FINISHED-1 no existe y SGA-1 ya está resuelto');
});

test('Jira sin nada que pedir: no se le pregunta', async (t) => {
  const jira = jiraFalso({});
  await actualizarMetricas(con(t, snowflakeFalso([INCIDENCIA]), { jira }));
  assert.deepEqual(jira.pedidas, []);
});

test('Jira sin configurar o sin respuesta: el informe sale igual y meta.jira dice por qué', async (t) => {
  const jira = jiraFalso({}, Object.assign(new Error('Configura Jira en ⚙️ Credenciales → Jira para medir THesc, Tesc y Tesc-r.'), { status: 400 }));
  const { jira: meta } = await actualizarMetricas(con(t, snowflakeFalso([ESCALADA]), { jira }));
  assert.deepEqual(meta, { at: null, tickets: 0, message: 'Configura Jira en ⚙️ Credenciales → Jira para medir THesc, Tesc y Tesc-r.' });
});

test('Jira: de las incidencias abiertas se pide el historial (cambios de equipo), también de los tickets ya resueltos que no lo tenían', async (t) => {
  const jira = jiraFalso({ 'SGA-1': TICKET, 'SGA-2': { created: '2026-02-01 12:00:00', resolved: '', status: 'Open' } });
  const d = con(t, snowflakeFalso([ESCALADA]), { jira });
  d.repositorio.guardarJira({ found: [{ key: 'SGA-1', ...TICKET, moves: null }], missing: ['FINISHED-1'] });
  await actualizarMetricas(d);
  assert.deepEqual([jira.pedidas[0].sort(), jira.pedidas.historial[0]], [['SGA-1', 'SGA-2'], ['SGA-1', 'SGA-2']]);
});

test('Jira: de ITSMECOM (muchos equipos), a quién se escala es su equipo; los traídos antes de guardarlo se vuelven a pedir', async (t) => {
  const jira = jiraFalso({ 'ITSMECOM-1': { ...TICKET, team: 'N2 Courier Support' } });
  const issue = filaDeRemedy({ ...INCIDENCIA, STATUS: 'ASSIGNED', VENDORTICKETNUMBER: 'ITS: ITSMECOM-1', AUDIT_DETAIL: ESCALADA.AUDIT_DETAIL, LASTMODIFIEDDATE: '2026-02-03 10:00:00.000' });
  const d = con(t, snowflakeFalso([issue]), { jira });
  d.repositorio.guardarJira({ found: [{ key: 'ITSMECOM-1', ...TICKET, moves: 0 }], missing: [] });
  await actualizarMetricas(d);
  assert.deepEqual(jira.pedidas[0], ['ITSMECOM-1']);
  assert.equal(d.repositorio.ticketsDeJira().get('ITSMECOM-1').team, 'N2 Courier Support');
  const { cols, dict } = await d.copia.leer();
  assert.deepEqual([dict.vtype[cols.vt[0]], dict.vproj[cols.vp[0]]], ['JIRA', 'ITSMECOM · N2 Courier Support']);
});

test('Jira: de lo que cambió de equipo sin saber de cuál a cuál se pide el historial, aunque esté cerrado, y llega a la tabla', async (t) => {
  const pedidas = [];
  const jira = { tickets: async (claves, { conHistorial, alAvanzar }) => { pedidas.push([[...claves], [...conHistorial]]); alAvanzar(claves.length); return { found: claves.map((k) => ({ key: k, ...TICKET, moves: 1, hops: [['Equipo A', 'Equipo B']] })), missing: [] }; } };
  const cerrada = filaDeRemedy({ ...INCIDENCIA, VENDORTICKETNUMBER: 'TEC: SGA-1', AUDIT_DETAIL: ESCALADA.AUDIT_DETAIL, LASTRESOLUTIONDATE: '2026-02-03 10:00:00.000', LASTMODIFIEDDATE: '2026-02-03 10:00:00.000' });
  const d = con(t, snowflakeFalso([cerrada]), { jira });
  d.repositorio.guardarJira({ found: [{ key: 'SGA-1', ...TICKET, moves: 1, team: '' }], missing: [] });
  await actualizarMetricas(d);
  assert.deepEqual(pedidas[0], [['SGA-1'], ['SGA-1']]);
  assert.deepEqual(JSON.parse(d.repositorio.ticketsDeJira().get('SGA-1').hops), [['Equipo A', 'Equipo B']]);
  const { cols, dict } = await d.copia.leer();
  assert.equal(dict.vhops[cols.vh[0]], 'Equipo A → Equipo B');
});

test('Jira: lo ya resuelto, con su historial, su equipo y sus saltos, no se vuelve a pedir', async (t) => {
  const jira = jiraFalso({});
  const cerrada = filaDeRemedy({ ...INCIDENCIA, VENDORTICKETNUMBER: 'TEC: SGA-1', AUDIT_DETAIL: ESCALADA.AUDIT_DETAIL });
  const d = con(t, snowflakeFalso([cerrada]), { jira });
  d.repositorio.guardarJira({ found: [{ key: 'SGA-1', ...TICKET, moves: 1, team: 'N2', hops: [['A', 'B']] }], missing: [] });
  await actualizarMetricas(d);
  assert.deepEqual(jira.pedidas, []);
});

test('sin nada nuevo: no es un error, cuentas a cero', async (t) => {
  const d = con(t, snowflakeFalso([INCIDENCIA], []));
  await actualizarMetricas(d);
  assert.deepEqual((await actualizarMetricas(d)).counts, { inserted: 0, updated: 0, unchanged: 0, kept: 0 });
  assert.deepEqual((await d.copia.leer()).cols.id, [7]);
});

test('un fallo a mitad: no entra nada, lo guardado sigue, se apunta y la siguiente vuelve a pedir lo mismo', async (t) => {
  const tarde = filaDeRemedy({ ...INCIDENCIA, INCIDENTNUMBER: 'INC000000000011', LASTMODIFIEDDATE: '2026-06-01 00:00:00.000' });
  const snowflake = snowflakeFalso([INCIDENCIA], [tarde, Object.assign(new Error('No se llega a Snowflake'), { status: 503 })], []);
  const lineas = [], d = con(t, snowflake, { registrar: (l) => lineas.push(l) });
  await actualizarMetricas(d);
  const antes = d.repositorio.extremos();
  await assert.rejects(actualizarMetricas(d), (e) => e.status === 503);
  assert.deepEqual([d.repositorio.extremos(), lineas[1], d.carga.avance()], [antes, '[sia] la actualización no ha entrado: No se llega a Snowflake', null]);
  await actualizarMetricas(d);
  assert.deepEqual(snowflake.pedidas[2], snowflake.pedidas[1]);
  assert.deepEqual((await d.copia.leer()).cols.id, [7]);
});

test('unos datos que no son los de la consulta: 400 y no entra nada', async (t) => {
  const d = con(t, snowflakeFalso([{ A: '1' }]));
  await assert.rejects(actualizarMetricas(d), (e) => e.status === 400 && /no trae INCIDENTNUMBER/.test(e.message));
  assert.deepEqual(d.repositorio.extremos(), { first: null, last: null });
});

test('un periodo de primera carga que no vale: 400 sin pedir nada y se puede volver a actualizar', async (t) => {
  const snowflake = snowflakeFalso([INCIDENCIA]), d = con(t, snowflake);
  await assert.rejects(actualizarMetricas(d, { from: '2026-02-30', to: '2026-03-01' }), (e) => e.status === 400);
  assert.deepEqual(snowflake.pedidas, []);
  assert.equal((await actualizarMetricas(d)).counts.inserted, 1);
});

test('dos actualizaciones a la vez: la segunda, 409; al acabar la primera, se puede volver a actualizar', async (t) => {
  let soltar;
  const d = con(t, { filas: async function* (sql, binds, { alSaberCuantas }) { alSaberCuantas(1); yield INCIDENCIA; await new Promise((r) => { soltar = r; }); } });
  const primera = actualizarMetricas(d);
  await new Promise((r) => setImmediate(r));
  await assert.rejects(actualizarMetricas(d), (e) => e.status === 409 && e.message === 'Ya se está actualizando: espera a que termine.');
  soltar();
  await primera;
  d.snowflake = snowflakeFalso([]);
  assert.equal((await actualizarMetricas(d)).counts.inserted, 0);
});

test('solo se guarda el grupo: lo que sale del grupo se quita de lo guardado y el registro lo cuenta', async (t) => {
  const otra = filaDeRemedy({ INCIDENTNUMBER: 'INC000000000009', ASSIGNEDGROUP: 'OTRO GRUPO', REPORTEDDATE: '2026-02-02 10:00:00.000' });
  const salida = { ...INCIDENCIA, ASSIGNEDGROUP: 'OTRO GRUPO', LASTMODIFIEDDATE: '2026-02-03 09:00:00.000' };
  const lineas = [], d = con(t, snowflakeFalso([INCIDENCIA, otra, { ...INCIDENCIA, INCIDENTNUMBER: 'INC000000000010' }], [salida]), { registrar: (l) => lineas.push(l) });
  await actualizarMetricas(d);
  assert.equal(d.repositorio.cuantas(), 2, 'la de otro grupo no entra');
  await actualizarMetricas(d);
  assert.equal(d.repositorio.cuantas(), 1, 'la que ha salido del grupo se quita');
  assert.match(lineas[1], /1 quitadas por salir del grupo/);
});

test('cancelar a mitad de la descarga: no entra nada y se cierra la descarga; ya guardada, no se cancela', async (t) => {
  const cerradas = [];
  const d = con(t, { filas: () => filasQueSeQuedan(INCIDENCIA, async () => { cerradas.push(true); return { done: true }; }) });
  const enMarcha = actualizarMetricas(d);
  await new Promise((r) => setTimeout(r, 20));
  assert.deepEqual(d.carga.cancelar(), { cancelled: true });
  await assert.rejects(enMarcha, (e) => e.cancelled === true && e.status === 409 && e.message === 'Cancelado: no ha entrado nada nuevo.');
  assert.deepEqual([cerradas, d.repositorio.cuantas(), d.carga.cancelar()], [[true], 0, { cancelled: false }]);
});

test('cancelar una descarga que no se deja cerrar: se cancela igual y se apunta', async (t) => {
  const lineas = [];
  const d = con(t, { filas: () => filasQueSeQuedan(INCIDENCIA, async () => { throw new Error('no se cierra'); }) }, { registrar: (l) => lineas.push(l) });
  const enMarcha = actualizarMetricas(d);
  await new Promise((r) => setTimeout(r, 20));
  d.carga.cancelar();
  await assert.rejects(enMarcha, (e) => e.cancelled === true);
  assert.equal(lineas[0], '[sia] la descarga cancelada no se ha cerrado: no se cierra');
});

test('cancelar una descarga que no sabe cerrarse: se cancela igual', async (t) => {
  const d = con(t, { filas: () => ({ ...filasQueSeQuedan(INCIDENCIA), return: undefined }) });
  const enMarcha = actualizarMetricas(d);
  await new Promise((r) => setTimeout(r, 20));
  d.carga.cancelar();
  await assert.rejects(enMarcha, (e) => e.cancelled === true);
});

test('la primera carga con un periodo pide ese periodo; luego, lo cambiado de siempre', async (t) => {
  const snowflake = snowflakeFalso([INCIDENCIA], []), d = con(t, snowflake);
  await actualizarMetricas(d, { from: '2026-03-01', to: '2026-03-31' });
  assert.deepEqual(snowflake.pedidas[0], ['2026-03-01 00:00:00.000', '2026-04-01 00:00:00.000'], 'desde el primer día, hasta el último incluido');
  await actualizarMetricas(d, { from: '2020-01-01', to: '2020-01-02' });
  assert.deepEqual(snowflake.pedidas[1], ['2026-02-01 10:00:00.000', '2026-02-01 06:00:00.000']);
});
