import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sqlDelPeriodo } from '../consulta.js';
import { CONSULTA_DE_MARZO } from './constantes.js';

test('sqlDelPeriodo: las fechas escritas en el texto, con el último día incluido, y solo el grupo', () => {
  const sql = sqlDelPeriodo({ from: '2026-03-01', to: '2026-03-31' });
  assert.match(sql, /REPORTEDDATE >= TO_TIMESTAMP_NTZ\('2026-03-01 00:00:00.000', 'YYYY-MM-DD HH24:MI:SS.FF3'\) AND REPORTEDDATE < TO_TIMESTAMP_NTZ\('2026-04-01 00:00:00.000'/);
  assert.match(sql, /AND TRIM\(ASSIGNEDGROUP\) = 'AYS SOPORTE'/);
  assert.doesNotMatch(sql, /TO_TIMESTAMP_NTZ\(\?/, 'sin parámetros: se puede copiar tal cual');
});

test('sqlDelPeriodo: la consulta de la actualización, con las notas, las hijas, la auditoría y el enlace de las del grupo', () => {
  const sql = sqlDelPeriodo({ from: '2026-03-01', to: '2026-03-01' });
  assert.match(sql, /group_incidents AS \(\n\s+SELECT \* FROM incidents WHERE TRIM\(ASSIGNEDGROUP\) = 'AYS SOPORTE'/);
  for (const c of ['WORKLOG_DETAIL', 'CHILDREQUEST', 'AUDIT_DETAIL', 'LINKREMEDY']) assert.match(sql, new RegExp(`AS ${c}\\b`));
  assert.ok(sql.includes('ORDER BY w.WORKLOGSUBMITDATE, w.WORKLOGID)'));
  assert.ok(sql.includes('ORDER BY f.CREATE_DATE_C, f.FIELD, f.FIELD_VALUE_ORIG, f.FIELD_VALUE, f.SUBMITTER_C)'));
});

test('sqlDelPeriodo: rechaza fechas que no existen, al revés o en otro formato', () => {
  for (const [from, to] of [['2026-02-30', '2026-03-01'], ['2026-03-01', '2026-02-30'], ['2026-03-02', '2026-03-01'], ['01/03/2026', '2026-03-01'], ['', '']]) {
    assert.throws(() => sqlDelPeriodo({ from, to }), { status: 400 });
  }
});

test('sqlDelPeriodo: la consulta de un mes, entera, tal como se copia a Snowflake', () => {
  assert.equal(sqlDelPeriodo({ from: '2026-03-01', to: '2026-03-31' }), CONSULTA_DE_MARZO);
});
