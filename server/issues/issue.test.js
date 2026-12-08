import test from 'node:test';
import assert from 'node:assert/strict';
import { toIssue, statusChanges, worklog, statusHistory, categorizationOf } from './issue.js';

const row = (o) => ({
  INCIDENTNUMBER: 'INC1', SUMMARY: '', PRIORITY: 'HIGH', STATUS: 'ASSIGNED', STATUSREASON: '', ASSIGNEE: '',
  ASSIGNEDGROUP: 'G', TAGS: '', REPORTEDDATE: '2026-10-01 08:00:12.000', LASTMODIFIEDDATE: '', LASTRESOLUTIONDATE: '',
  NOTES: '', CATEGORIZATIONTIER1: '', CATEGORIZATIONTIER2: '', CATEGORIZATIONTIER3: '', RESOLUTION: '', VENDORTICKETNUMBER: '', CHILDREQUEST: '', LINKREMEDY: '', AUDIT_DETAIL: '', WORKLOG_DETAIL: '', ...o,
});

test('summary: código de centro aparte y sin la criticidad escrita a mano', () => {
  const i = toIssue(row({ SUMMARY: '100998 Alta ECOM ZARA ES13 EWMS - PO no cierra' }));
  assert.equal(i.center, '100998');
  assert.equal(i.text, 'ECOM ZARA ES13 EWMS - PO no cierra');
  assert.equal(toIssue(row({ SUMMARY: '100813 Crítica Sorter' })).text, 'Sorter');
  assert.equal(toIssue(row({ SUMMARY: '101117 ECOM ZARA TR 382' })).text, 'ECOM ZARA TR 382');
});

test('summary sin código: tal cual', () => {
  const i = toIssue(row({ SUMMARY: '[COMMS] 100362 Baja PAQUETERIA' }));
  assert.equal(i.center, '');
  assert.equal(i.text, '[COMMS] 100362 Baja PAQUETERIA');
});

test('tags: SISU y priorizada por negocio', () => {
  const i = toIssue(row({ TAGS: 'SIGLO_TIP_SOL=1; SISUINC;PRIO' }));
  assert.equal(i.sisu, true);
  assert.equal(i.prio, true);
  assert.equal(toIssue(row({ TAGS: 'SIGLO_TIP_SOL=1' })).sisu, false);
});

test('fechas al minuto', () => {
  assert.equal(toIssue(row({})).reported, '2026-10-01 08:00');
});

test('statusChanges: solo los cambios de estado', () => {
  const audit = '2026-09-30 04:27:46.000 - robot.siglo - Urgency: 2-High → 2-High | 2026-09-30 05:00:46.000 - X - Status: Assigned → In Progress | 2026-10-01 12:16:15.000 - Y - Status: In Progress → Resolved';
  assert.deepEqual(statusChanges(audit), [['2026-09-30 05:00', 'Assigned', 'In Progress'], ['2026-10-01 12:16', 'In Progress', 'Resolved']]);
  assert.deepEqual(statusChanges(''), []);
});

test('categoría por niveles, sin huecos', () => {
  assert.equal(toIssue(row({ CATEGORIZATIONTIER1: 'ECOM ZARA ES13', CATEGORIZATIONTIER2: 'EWMS' })).category, 'ECOM ZARA ES13 › EWMS');
});

test('worklog: notas en orden, al minuto, sin la columna no hay ninguna', () => {
  const text = '2026-10-22 20:24:05.000 - RICARDOEB - [ANALISIS] Verificamos | 2026-10-22 20:23:22.000 - RICARDOEB - [SITUACION INICIAL] Indican que no';
  assert.deepEqual(worklog(text), [
    { at: '2026-10-22 20:23', who: 'RICARDOEB', text: '[SITUACION INICIAL] Indican que no' },
    { at: '2026-10-22 20:24', who: 'RICARDOEB', text: '[ANALISIS] Verificamos' },
  ]);
  assert.deepEqual(toIssue(row({})).worklog, []);
});

test('worklog: dos notas del mismo minuto, en su orden real aunque el CSV traiga primero la nueva', () => {
  const text = '2026-10-22 20:24:50.000 - ANA - [DIAGNOSTICO] El bueno | 2026-10-22 20:24:05.000 - ANA - [DIAGNOSTICO] El viejo';
  assert.deepEqual(worklog(text).map((n) => n.text), ['[DIAGNOSTICO] El viejo', '[DIAGNOSTICO] El bueno']);
});

test('worklog: las notas del método, enteras; las automáticas, recortadas', () => {
  const long = 'x'.repeat(5000);
  const [auto, method] = worklog(`2026-10-22 20:25:00.000 - ANA - [RESOLUCION] ${long} | 2026-10-22 20:24:00.000 - REMEDY - ${long}`);
  assert.deepEqual([auto.text.length, method.text.length], [1000, 5000 + '[RESOLUCION] '.length]);
});

test('las notas de trabajo de Remedy, troceadas y por orden, con la fecha al minuto', () => {
  const i = toIssue(row({ WORKLOG_DETAIL: '2026-10-06 14:40:00.000 - ANA LOPEZ - Llamada al centro | 2026-10-06 15:10:00.000 - LUIS - [CALL] Sin respuesta' }));
  assert.deepEqual(i.worklog, [
    { at: '2026-10-06 14:40', who: 'ANA LOPEZ', text: 'Llamada al centro' },
    { at: '2026-10-06 15:10', who: 'LUIS', text: '[CALL] Sin respuesta' },
  ]);
  assert.deepEqual(toIssue(row()).worklog, []);
});

test('statusHistory: de la cola a una persona y después a En curso, con quién en cada paso', () => {
  const audit = [
    '2026-12-05 10:30:00.000 - escritura - Status: Assigned → In Progress',
    '2026-12-05 10:00:00.000 - escritura - Assignee:  → Ana López',
  ].join(' | ');
  assert.deepEqual(statusHistory(audit, 'IN_PROGRESS', 'Ana López'), [
    { at: '2026-12-05 10:00', from: { status: 'Assigned', who: '', reason: '' }, to: { status: 'Assigned', who: 'Ana López', reason: '' } },
    { at: '2026-12-05 10:30', from: { status: 'Assigned', who: 'Ana López', reason: '' }, to: { status: 'In Progress', who: 'Ana López', reason: '' } },
  ]);
  assert.deepEqual(toIssue(row({ AUDIT_DETAIL: audit })).history.length, 2);
});

test('statusHistory: el motivo de Pendiente va con su cambio de estado (no es un paso aparte); al salir de Pendiente, sin motivo', () => {
  const audit = [
    '2026-12-07 18:00:00.000 - escritura - Status: In Progress → Pending',
    '2026-12-07 18:00:00.000 - escritura - Status_Reason:  → Third Party Vendor Action Reqd',
    '2026-12-07 17:00:00.000 - escritura - Assignee:  → Javi',
    '2026-12-08 09:00:00.000 - escritura - Status: Pending → In Progress',
    '2026-12-08 09:00:00.000 - escritura - Status_Reason: Third Party Vendor Action Reqd → ',
  ].join(' | ');
  assert.deepEqual(statusHistory(audit, 'IN_PROGRESS', 'Javi').map(({ from, to }) => [from.status, from.who, from.reason, to.status, to.who, to.reason]), [
    ['In Progress', '', '', 'In Progress', 'Javi', ''],
    ['In Progress', 'Javi', '', 'Pending', 'Javi', 'Third Party Vendor Action Reqd'],
    ['Pending', 'Javi', 'Third Party Vendor Action Reqd', 'In Progress', 'Javi', ''],
  ]);
});

test('statusHistory: sin cambios de responsable en el historial, no se sabe de quién era (who null)', () => {
  const audit = '2026-10-02 09:00:00.000 - ana - Status: Assigned → In Progress | 2026-10-03 09:00:00.000 - ana - Status: In Progress → Pending';
  assert.deepEqual(statusHistory(audit, 'PENDING', 'Ana').map(({ from, to }) => [from.status, from.who, to.status, to.who]), [
    ['Assigned', null, 'In Progress', null],
    ['In Progress', null, 'Pending', null],
  ]);
  assert.deepEqual(statusHistory('', 'ASSIGNED', ''), []);
});

test('statusHistory: un responsable que se quita vuelve a la cola; lo que no es estado ni responsable no cuenta', () => {
  const audit = '2026-12-05 11:00:00.000 - x - Assignee: Ana López → | 2026-12-05 10:59:00.000 - x - Vendor Ticket Number:  → SISUPAC-1 | 2026-12-05 10:00:00.000 - x - Assignee: Luis → Ana López';
  assert.deepEqual(statusHistory(audit, 'ASSIGNED', '').map(({ from, to }) => [from.who, to.who]), [['Luis', 'Ana López'], ['Ana López', '']]);
});

test('statusHistory: responsable y estado en la misma escritura van primero el responsable, vengan como vengan', () => {
  const same = (first, second) => `2026-12-05 21:20:25.252 - x - ${first} | 2026-12-05 21:20:25.252 - x - ${second}`;
  const expected = [['Assigned', '', 'Assigned', 'Javi'], ['Assigned', 'Javi', 'In Progress', 'Javi']];
  const flat = (h) => h.map(({ from, to }) => [from.status, from.who, to.status, to.who]);
  assert.deepEqual(flat(statusHistory(same('Status: Assigned → In Progress', 'Assignee:  → Javi'), 'IN_PROGRESS', 'Javi')), expected);
  assert.deepEqual(flat(statusHistory(same('Assignee:  → Javi', 'Status: Assigned → In Progress'), 'IN_PROGRESS', 'Javi')), expected);
});

test('categorizationOf: de Remedy, producto con su nombre y la operacional (una categoría); de la consulta, sus tres niveles son los de producto', () => {
  assert.deepEqual(categorizationOf({ PRODUCTTIER1: 'AYS CENTRO', PRODUCTTIER2: 'SGA', PRODUCTTIER3: '', PRODUCTNAME: 'EWMS', OPERATIONAL: 'BUG DEL SISTEMA' }),
    { product: ['AYS CENTRO', 'SGA', ''], productName: 'EWMS', operational: 'BUG DEL SISTEMA' });
  assert.deepEqual(toIssue(row({ CATEGORIZATIONTIER1: 'AYS CENTRO', CATEGORIZATIONTIER2: 'SGA' })).categorization,
    { product: ['AYS CENTRO', 'SGA', ''], productName: '', operational: '' });
});

test('statusHistory: un traspaso entre SGA y SISU es un solo paso, con el origen en lugar de la persona', () => {
  const audit = [
    '2026-12-08 10:00:00.000 - escritura - TAGS:  → SISUINC',
    '2026-12-08 10:00:00.000 - escritura - Assignee: Javi → ',
    '2026-12-08 10:00:00.000 - escritura - Status: In Progress → Assigned',
    '2026-12-08 09:00:00.000 - escritura - Status: Assigned → In Progress',
  ].join(' | ');
  const h = statusHistory(audit, 'ASSIGNED', '');
  assert.deepEqual(h.map(({ from, to }) => [from.status, from.team, to.status, to.team, to.who]), [
    ['Assigned', undefined, 'In Progress', undefined, 'Javi'],
    ['In Progress', 'SGA', 'Assigned', 'SISU', ''],
  ]);
  const same = statusHistory('2026-12-08 10:00:00.000 - escritura - TAGS: PRIO → PRIO;TSYS', 'ASSIGNED', '');
  assert.deepEqual(same, [], 'otra etiqueta, sin cambio de origen: no es un paso');
});
