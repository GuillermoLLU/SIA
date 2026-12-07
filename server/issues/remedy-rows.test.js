import test from 'node:test';
import assert from 'node:assert/strict';
import { toRow, localTime, incidentsQuery, byNumbers } from './remedy-rows.js';
import { REQUIRED } from './snapshot.js';
import { toIssue } from './issue.js';

const at = (s) => new Date(s).toISOString();   // hora local → ISO, como la da la API

test('localTime: de ISO a la hora local de la consulta; sin fecha, vacío', () => {
  assert.equal(localTime(at('2026-12-01T09:05:03.020')), '2026-12-01 09:05:03.020');
  assert.equal(localTime(null), '');
  assert.equal(localTime('no'), '');
});

test('las consultas: las del grupo abiertas o resueltas desde una fecha, y varias incidencias de una vez', () => {
  assert.equal(incidentsQuery('2026-11-01T00:00:00.000Z'), `'Assigned Group' = "AYS SOPORTE" AND ('Status' < "Resolved" OR 'Last Resolved Date' >= "2026-11-01T00:00:00.000Z")`);
  assert.equal(byNumbers(['INC1', 'IN"C2']), `'Incident Number' = "INC1" OR 'Incident Number' = "IN""C2"`);
  assert.equal(byNumbers(['INC1'], 'Request ID01'), `'Request ID01' = "INC1"`);
});

test('toRow: una incidencia de Remedy es la fila de la consulta que ya entiende SIA', () => {
  const row = toRow({
    'Incident Number': 'INC1', Description: '900101 Alta No imprime', 'Detailed Decription': 'Detalle', Tags: 'SISUINC', Priority: 'High',
    Status: 'In Progress', Status_Reason: null, Assignee: 'Ana', 'Assigned Group': 'AYS SOPORTE', 'Reported Date': at('2026-12-01T08:10:00'),
    'Last Modified Date': at('2026-12-01T09:00:00'), 'Last Resolved Date': null, 'Product Categorization Tier 1': 'AYS CENTRO',
    'Categorization Tier 1': 'OPERACIONAL', 'Categorization Tier 3': 'Expediciones', 'Vendor Ticket Number': 'SISUPAC-1',
  }, [
    { 'Submit Date': at('2026-12-01T08:50:00'), 'Work Log Submitter': 'ana', 'Detailed Description': '[SITUACION INICIAL] No imprime' },
    { 'Submit Date': at('2026-12-01T08:55:00'), 'Work Log Submitter': 'ana', 'Detailed Description': '[ANALISIS] Mirado' },
  ], [{ 'Create Date': at('2026-12-01T09:00:00'), User: 'ana', Log: 'Status: Assigned → In Progress' }]);
  assert.deepEqual(Object.keys(row).filter((k) => REQUIRED.includes(k)).length, REQUIRED.length);
  assert.equal(row.STATUS, 'IN_PROGRESS');
  assert.equal(row.PRIORITY, 'HIGH');
  assert.deepEqual([row.CATEGORIZATIONTIER1, row.CATEGORIZATIONTIER3], ['AYS CENTRO', ''], 'la de producto, sin mezclar la operacional');
  assert.equal(toIssue(row).serviceType, '', 'sin tipo en Remedy');
  assert.equal(toIssue(toRow({ 'Incident Number': 'INC2', 'Service Type': 'Infrastructure Event' })).serviceType, 'Infrastructure Event');
  assert.deepEqual(toIssue(row).categorization, { product: ['AYS CENTRO', '', ''], productName: '', operational: 'Expediciones' }, 'la operacional, una sola: la de su nivel 3');
  const issue = toIssue(row);
  assert.deepEqual([issue.id, issue.center, issue.text, issue.status, issue.priority, issue.sisu], ['INC1', '900101', 'No imprime', 'IN_PROGRESS', 'HIGH', true]);
  assert.deepEqual(issue.changes, [['2026-12-01 09:00', 'Assigned', 'In Progress']]);
  assert.deepEqual(issue.worklog.map((n) => [n.at, n.who, n.text]), [
    ['2026-12-01 08:50', 'ana', '[SITUACION INICIAL] No imprime'],
    ['2026-12-01 08:55', 'ana', '[ANALISIS] Mirado'],
  ]);
});

test('toRow: sin notas ni historial, vacíos; sin datos, textos vacíos', () => {
  const row = toRow({ 'Incident Number': 'INC1', Status: 'Pending' });
  assert.deepEqual([row.WORKLOG_DETAIL, row.AUDIT_DETAIL, row.SUMMARY, row.REPORTEDDATE, row.STATUS], ['', '', '', '', 'PENDING']);
});

test('toRow: la recurrencia de Remedy, su padre y sus hijas, llega a la issue; sin ella, vacía', () => {
  const issue = toIssue(toRow({ 'Incident Number': 'INC2', Status: 'Assigned' }, [], [], { parent: 'INC1', children: ['INC3', 'INC4'] }));
  assert.deepEqual([issue.parent, issue.children], ['INC1', ['INC3', 'INC4']]);
  const alone = toIssue(toRow({ 'Incident Number': 'INC2', Status: 'Assigned' }));
  assert.deepEqual([alone.parent, alone.children], ['', []]);
});
