import { test } from 'node:test';
import assert from 'node:assert/strict';
import { consultaPara } from '../consulta.js';
import { consultaDe, rangoDe, rangoDeLaPrimeraCarga } from '../ayudantes-consulta.js';
import { PRIMERA_CARGA, SESION } from '../constantes-consulta.js';
import { CONSULTA_DE_LA_PRIMERA_CARGA } from './constantes.js';

test('rangoDe: sin nada guardado, la primera carga desde 2025 (para comparar con el año anterior) y sin filtro de cambios', () => {
  assert.deepEqual(rangoDe({ first: null, last: null }), { floor: PRIMERA_CARGA, since: null });
  assert.deepEqual(rangoDe({ first: '2025-01-01 00:00:00', last: 'no es fecha' }), { floor: PRIMERA_CARGA, since: null });
  assert.equal(PRIMERA_CARGA, '2025-01-01 00:00:00.000');
});

test('rangoDe: lo cambiado desde la última modificación menos 6 horas; el suelo, la apertura más antigua', () => {
  assert.deepEqual(rangoDe({ first: '2025-11-20 08:00:00', last: '2026-03-02 10:15:30.250' }), { floor: '2025-11-20 08:00:00.000', since: '2026-03-02 04:15:30.250' });
  assert.equal(rangoDe({ first: '2026-01-01 00:00:00.000', last: '2026-01-01 03:00:00.000' }).since, '2025-12-31 21:00:00.000');
});

test('la consulta: las notas, las hijas y la auditoría solo para las del grupo; las demás, sin esos datos', () => {
  const { sql } = consultaDe({ floor: PRIMERA_CARGA, since: null });
  assert.match(sql, /group_incidents AS \(\n\s+SELECT \* FROM incidents WHERE TRIM\(ASSIGNEDGROUP\) = 'AYS SOPORTE'/);
  for (const desde of ['worklog_agg', 'association_agg', 'audit_agg']) {
    const bloque = sql.slice(sql.indexOf(`${desde} AS (`), sql.indexOf('\n),', sql.indexOf(`${desde} AS (`)));
    assert.match(bloque, /FROM SGA\.SIGLO\.REMEDY_\w+/);
    assert.match(bloque, /IN \(SELECT INCIDENTNUMBER FROM group_incidents\)/);
  }
  assert.match(sql, /FROM incidents t1/, 'el resultado trae todas las cambiadas, también las que salen del grupo');
});

test('consultaDe: la primera carga filtra solo por la apertura', () => {
  const { sql, binds } = consultaDe({ floor: PRIMERA_CARGA, since: null });
  assert.deepEqual(binds, [PRIMERA_CARGA]);
  assert.match(sql, /WHERE REPORTEDDATE >= TO_TIMESTAMP_NTZ\(\?, 'YYYY-MM-DD HH24:MI:SS.FF3'\)\n\)/);
  assert.doesNotMatch(sql, /LASTMODIFIEDDATE/);
});

test('consultaDe: la actualización trae solo lo cambiado; las fechas, por binds y en orden', () => {
  const { sql, binds } = consultaDe({ floor: '2025-11-20 08:00:00.000', since: '2026-02-28 10:15:30.250' });
  assert.deepEqual(binds, ['2025-11-20 08:00:00.000', '2026-02-28 10:15:30.250']);
  assert.match(sql, /AND COALESCE\(LASTMODIFIEDDATE, REPORTEDDATE\) >= TO_TIMESTAMP_NTZ\(\?,/);
  assert.doesNotMatch(sql, /2025-11-20|2026-02-28/);
  assert.equal(sql.split('(?,').length - 1, 2);
});

test('consultaDe: las columnas del CSV de antes (notas, hijas, historial y enlace)', () => {
  const { sql } = consultaDe({ floor: PRIMERA_CARGA, since: null });
  for (const c of ['WORKLOG_DETAIL', 'CHILDREQUEST', 'AUDIT_DETAIL', 'LINKREMEDY']) assert.match(sql, new RegExp(`AS ${c}\\b`));
});

test('consultaDe: notas y cambios de un mismo segundo, siempre en el mismo orden', () => {
  const { sql } = consultaDe({ floor: PRIMERA_CARGA, since: null });
  assert.ok(sql.includes('ORDER BY w.WORKLOGSUBMITDATE, w.WORKLOGID)'));
  assert.ok(sql.includes('ORDER BY f.CREATE_DATE_C, f.FIELD, f.FIELD_VALUE_ORIG, f.FIELD_VALUE, f.SUBMITTER_C)'));
});

test('SESION: una sola sentencia que fija las cuatro fechas con milisegundos', () => {
  assert.equal(SESION.length, 1);
  for (const v of ['', '_NTZ', '_LTZ', '_TZ']) assert.ok(SESION[0].includes(`TIMESTAMP${v}_OUTPUT_FORMAT = 'YYYY-MM-DD HH24:MI:SS.FF3'`), v);
});

test('consultaDe: con until, la primera carga de un periodo llega hasta ese día, sin incluirlo', () => {
  const { sql, binds } = consultaDe({ floor: '2026-03-01 00:00:00.000', since: null, until: '2026-04-01 00:00:00.000' });
  assert.match(sql, /AND REPORTEDDATE < TO_TIMESTAMP_NTZ\(\?, 'YYYY-MM-DD HH24:MI:SS.FF3'\)/);
  assert.deepEqual(binds, ['2026-03-01 00:00:00.000', '2026-04-01 00:00:00.000']);
});

test('rangoDeLaPrimeraCarga: desde el primer día hasta el último incluido; fechas que no valen, 400', () => {
  assert.deepEqual(rangoDeLaPrimeraCarga({ from: '2026-02-28', to: '2026-03-01' }), { floor: '2026-02-28 00:00:00.000', since: null, until: '2026-03-02 00:00:00.000' });
  assert.deepEqual(rangoDeLaPrimeraCarga({ from: '2026-03-01', to: '2026-03-01' }).until, '2026-03-02 00:00:00.000');
  for (const [from, to] of [['2026-02-30', '2026-03-01'], ['2026-03-01', '2026-02-30'], ['2026-03-02', '2026-03-01'], ['01/03/2026', '2026-03-01'], ['', ''], [undefined, '2026-03-01']]) {
    assert.throws(() => rangoDeLaPrimeraCarga({ from, to }), { status: 400, message: 'Periodo no válido: desde y hasta, con fecha AAAA-MM-DD, y desde no posterior a hasta.' });
  }
});

test('consultaPara: con la base vacía y un periodo, ese periodo; con datos, lo cambiado de siempre aunque llegue un periodo', () => {
  assert.deepEqual(consultaPara({ first: null, last: null }, { from: '2026-03-01', to: '2026-03-31' }).binds, ['2026-03-01 00:00:00.000', '2026-04-01 00:00:00.000']);
  assert.deepEqual(consultaPara({ first: null, last: null }, {}).binds, [PRIMERA_CARGA]);
  assert.deepEqual(consultaPara({ first: null, last: null }).binds, [PRIMERA_CARGA]);
  assert.deepEqual(consultaPara({ first: '2026-02-01 10:00:00.000', last: '2026-02-01 12:00:00.000' }, { from: '2020-01-01', to: '2020-01-02' }).binds, ['2026-02-01 10:00:00.000', '2026-02-01 06:00:00.000']);
});

test('la consulta de la primera carga, entera: cada nota y cada cambio con su fecha, su autor y su texto unidos, y el enlace a Remedy', () => {
  assert.equal(consultaDe({ floor: PRIMERA_CARGA, since: null }).sql, CONSULTA_DE_LA_PRIMERA_CARGA);
});
