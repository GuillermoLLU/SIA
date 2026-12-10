import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readIssue, timeUntil,} from '../issue-de-remedy.js';
import { statusHistory, noteFlags, vendorOf, jiraKeys, scopeOf, operationOf, tagFlags } from '../ayudantes-issue-de-remedy.js';
import { filaDeRemedy } from './ayudantes.js';
import { FLAG, SCOPE } from '../constantes-issue-de-remedy.js';
import { at, audit,} from './ayudantes-calculo.js';
import { BASE } from './constantes-calculo.js';

test('minutos desde el 1 de enero; -1 si no hay fecha', () => {
  assert.equal(at('2026-01-01 00:00:59'), 0);
  assert.equal(at('2026-01-02 01:30:00.000'), 1530);
  assert.equal(at(''), -1);
});

test('historial: cada paso con quien lo hizo', () => {
  const h = statusHistory(audit(
    ['10:00', 'robot', 'Status: New → Assigned'],
    ['10:10', 'ana', 'Status_Reason:  → Third Party Vendor Action Reqd'],
    ['10:20', 'luis', 'Status_Reason: Third Party Vendor Action Reqd → Client Action Required'],
    ['10:30', 'pepe', 'Status: Assigned → Resolved'],
  ), { reported: 0, modified: 0, openNow: false, at: (s) => Number(s.slice(11, 13)) * 60 + Number(s.slice(14, 16)) });
  assert.deepEqual(h.steps, [[1, 610, 'ana'], [2, 620, 'luis'], [0, 630, 'pepe']]);
});

test('historial: tiempos por estado, primera actuación, paso a En curso, devoluciones y reapertura', () => {
  const h = statusHistory(audit(
    ['10:00', 'robot', 'Status: New → Assigned'],
    ['10:20', 'ana', 'Status: Assigned → In Progress'],
    ['10:50', 'ana', 'Status: In Progress → Assigned'],
    ['11:00', 'ana', 'Status_Reason:  → Third Party Vendor Action Reqd'],
    ['11:00', 'ana', 'Status: Assigned → Pending'],
    ['12:00', 'ana', 'Status: Pending → Resolved'],
    ['13:00', 'luis', 'Status: Resolved → In Progress'],
    ['13:30', 'luis', 'Status: In Progress → Resolved'],
  ), { reported: at('2026-01-01 09:55:00'), modified: -1, openNow: false, at });
  assert.deepEqual(h.time, { queue: 30, work: 60, client: 0, vendor: 60, other: 0 });
  assert.equal(h.first, 25);
  assert.equal(h.start, 25);
  assert.equal(h.bounces, 1);
  assert.equal(h.pendings, 1);
  assert.equal(h.reopened, true);
  assert.deepEqual(h.resolvedBy, ['ana', 'luis']);

  assert.deepEqual(h.spans, [[600, 620, 'queue'], [620, 650, 'work'], [650, 660, 'queue'], [660, 720, 'vendor'], [780, 810, 'work']]);
  assert.deepEqual(timeUntil(h.spans, at('2026-01-01 09:55:00'), at('2026-01-01 11:30:00')), { queue: 30, work: 30, client: 0, vendor: 30, other: 0 });
});

test('historial: abierta ahora, el estado actual cuenta hasta el último movimiento; sin En curso, start = -1', () => {
  const h = statusHistory(audit(['10:00', 'robot', 'Status: New → Assigned']),
    { reported: at('2026-01-01 10:00:00'), modified: at('2026-01-01 12:00:00'), openNow: true, at });
  assert.equal(h.time.queue, 120);
  assert.equal(h.first, -1);
  assert.equal(h.start, -1);
});

test('notas: marcas entre corchetes y notas del agente de IA', () => {
  const w = audit(['10:00', 'pepe', '[MAJOR INCIDENT] caída'], ['10:01', 'pepe', '[CALL] al centro'], ['10:02', 'logsup.ia', 'informe'],
    ['10:03', 'pepe', '[HITL_REVIEW_OK] bien'], ['10:04', 'pepe', '[IA_FAIL] mal'], ['10:05', 'pepe', '[RECURRENCIA]']);
  assert.equal(noteFlags(w), FLAG.MAJOR | FLAG.CALL | FLAG.IA | FLAG.HITL_OK | FLAG.IA_FAIL | FLAG.RECURRENCE);
  assert.equal(noteFlags(''), 0);
});

test('notas de análisis con IA (#58): [DIAGNOSTICO_IA] marca; [ANALISIS] sin _IA, no (TC-06)', () => {
  assert.equal(noteFlags(audit(['10:00', 'pepe', '[DIAGNOSTICO_IA] causa'])), FLAG.IA_NOTE);
  assert.equal(noteFlags(audit(['10:00', 'pepe', '[Análisis_IA] revisado'], ['10:01', 'pepe', '[ANTECEDENTES_IA] INC1'])), FLAG.IA_NOTE);
  assert.equal(noteFlags(audit(['10:00', 'pepe', '[ANALISIS] a mano'])), 0);
});

test('escalada (#48): en Pendiente con motivo Third Party Vendor Action Reqd en algún momento, aunque luego cambie', () => {
  const o = { reported: 600, modified: 900, openNow: false, at };
  assert.equal(statusHistory(audit(['10:00', 'ana', 'Status: Assigned → Pending'], ['10:00', 'ana', 'Status_Reason:  → Third Party Vendor Action Reqd'],
    ['11:00', 'ana', 'Status_Reason: Third Party Vendor Action Reqd → Client Action Required']), o).thirdParty, true);
  assert.equal(statusHistory(audit(['10:00', 'ana', 'Status: Assigned → Pending'], ['10:00', 'ana', 'Status_Reason:  → Supplier Delivery']), o).thirdParty, false);
});

test('claves Jira: todas las del ticket de tercero y las de las notas, sin repetir', () => {
  assert.deepEqual(jiraKeys('TEC: ITSMECOM-5356582 / ITSMECOM-5321940', audit(['10:00', 'ana', 'Escalado a SGAXWMSAP-15631 y ITSMECOM-5321940'])),
    ['ITSMECOM-5356582', 'ITSMECOM-5321940', 'SGAXWMSAP-15631']);
  assert.deepEqual(jiraKeys('', ''), []);
});

test('ticket de tercero: prefijo conocido, clave Jira, otro texto', () => {
  assert.deepEqual(vendorOf('TEC: SGAEWMSAP-7037'), { type: 'TEC', project: 'SGAEWMSAP', key: 'SGAEWMSAP-7037' });
  assert.deepEqual(vendorOf('ABC-12'), { type: 'JIRA', project: 'ABC', key: 'ABC-12' });
  assert.deepEqual(vendorOf('XYZ: algo'), { type: 'OTRO', project: '', key: '' });
  assert.deepEqual(vendorOf(' '), { type: '', project: '', key: '' });

  assert.deepEqual(vendorOf('ITD:SGAEWMSAP-6990'), { type: 'JIRA', project: 'SGAEWMSAP', key: 'SGAEWMSAP-6990' });
  assert.deepEqual(vendorOf('ITS: returns ITSMECOM-5207685'), { type: 'JIRA', project: 'ITSMECOM', key: 'ITSMECOM-5207685' });
  assert.deepEqual(vendorOf('ITD: MAE: INC000026966520'), { type: 'MAE', project: '', key: '' });
  assert.deepEqual(vendorOf('its: ITD: TEC: ABC-1'), { type: 'TEC', project: 'ABC', key: 'ABC-1' });
});

test('ámbito: SISU, SGA, petición y fuera', () => {
  const tags = (...t) => new Set(t);
  assert.equal(scopeOf('ECOM lo que sea', 'USER_SERVICE_RESTORATION', tags('SISUINC')), SCOPE.SISU);
  assert.equal(scopeOf('100001 High ECOM ZARA X PACKING - algo', 'USER_SERVICE_RESTORATION', tags()), SCOPE.SGA);
  assert.equal(scopeOf('Bloqueo DB2 en tabla', 'USER_SERVICE_REQUEST', tags()), SCOPE.REQUEST);
  assert.equal(scopeOf('ECOM RBS caída', 'USER_SERVICE_RESTORATION', tags()), SCOPE.OUT);
  assert.equal(scopeOf('otra cosa', 'USER_SERVICE_RESTORATION', tags()), SCOPE.OUT);
});

test('tipo de operación por el prefijo de la categoría 2', () => {
  assert.equal(operationOf('Ecom Zara AE3'), 'ECOM Zara');
  assert.equal(operationOf('ECOM BRANDS'), 'ECOM Cadenas');
  assert.equal(operationOf('Paquetería X'), 'Paquetería');
  assert.equal(operationOf('cualquier cosa'), 'Otros');
  assert.equal(operationOf(''), 'Sin clasificar');
});

test('fila entera → incidencia medida', () => {
  const i = readIssue({
    INCIDENTNUMBER: 'INC000000000123', ASSIGNEE: ' ANA LOPEZ ', SUMMARY: ' 100001 High ECOM ZARA X PACKING - Etiqueta mal impresa ',
    PRIORITY: 'HIGH', STATUS: 'CLOSED', STATUSREASON: '', SERVICETYPE: 'USER_SERVICE_RESTORATION', TAGS: 'SIGLO_TIP_SOL=3; PRIO;IA_SOLVED_OK',
    REPORTEDDATE: '2026-01-01 09:55:00', LASTRESOLUTIONDATE: '2026-01-01 12:00:00', LASTMODIFIEDDATE: '2026-01-02 08:00:00',
    RESOLUTION: 'Reimpresa 3 veces', VENDORTICKETNUMBER: '', PRODUCTCATEGORIZATIONTIER1: 'AYS ES13-ILLESCAS', PRODUCTCATEGORIZATIONTIER2: 'ECOM ZARA',
    PRODUCTCATEGORIZATIONTIER3: 'packing', CATEGORIZATIONTIER3: 'Etiqueta', WORKLOG_DETAIL: '',
    AUDIT_DETAIL: audit(['10:00', 'robot', 'Status: New → Assigned'], ['10:30', 'ana', 'Status: Assigned → Resolved']),
  }, BASE);
  assert.equal(i.id, 123);
  assert.equal(i.assignee, 'ANA LOPEZ');
  assert.equal(i.centre, 'ES13-ILLESCAS');
  assert.equal(i.area, 'ECOM ZARA');
  assert.equal(i.module, 'PACKING');
  assert.equal(i.scope, SCOPE.SGA);
  assert.equal(i.flags, FLAG.PRIO | FLAG.IA_SOLVED);
  assert.equal(i.first, 35);
  assert.equal(i.start, -1);
  assert.equal(i.title, '100001 High ECOM ZARA X PACKING - Etiqueta mal impresa');
  assert.equal(i.resolution, 'reimpresa # veces');
  assert.ok(i.themes > 0);
});

test('lo atendido (#48): cada paso a Resuelta, a Pendiente de proveedor y a Pendiente de cliente, con su minuto', () => {
  const o = { reported: 600, modified: 900, openNow: false, at };
  const { events } = statusHistory(audit(
    ['10:00', 'ana', 'Status: Assigned → Pending'], ['10:00', 'ana', 'Status_Reason:  → Third Party Vendor Action Reqd'],
    ['11:00', 'ana', 'Status_Reason: Third Party Vendor Action Reqd → Client Action Required'],
    ['12:00', 'ana', 'Status: Pending → Resolved'], ['13:00', 'ana', 'Status: Resolved → Assigned'], ['14:00', 'ana', 'Status: Assigned → Resolved'],
    ['15:00', 'ana', 'Status_Reason:  → Supplier Delivery']), o);
  assert.deepEqual(events, { vendor: [600], client: [660], resolved: [720, 840] });
});

test('el Vendor Ticket Number viaja también tal cual (sin espacios a los lados), para la sábana', () => {
  const row = { INCIDENTNUMBER: 'INC000000000123', ASSIGNEE: 'ANA', SUMMARY: 'x', PRIORITY: 'HIGH', STATUS: 'CLOSED', STATUSREASON: '', SERVICETYPE: '', TAGS: '',
    REPORTEDDATE: '2026-01-01 10:00:00', LASTRESOLUTIONDATE: '', LASTMODIFIEDDATE: '', RESOLUTION: '', VENDORTICKETNUMBER: ' TEC: ITSMECOM-1 / ITSMECOM-2 ',
    PRODUCTCATEGORIZATIONTIER1: '', PRODUCTCATEGORIZATIONTIER2: '', PRODUCTCATEGORIZATIONTIER3: '', CATEGORIZATIONTIER3: '', AUDIT_DETAIL: '', WORKLOG_DETAIL: '' };
  const i = readIssue(row, BASE);
  assert.equal(i.vendorText, 'TEC: ITSMECOM-1 / ITSMECOM-2');
  assert.equal(i.vendor.key, 'ITSMECOM-1');
});

test('tagFlags: cada etiqueta, su marca; sin ellas, ninguna', () => {
  const marcas = (...etiquetas) => tagFlags(new Set(etiquetas));
  assert.equal(marcas(), 0);
  assert.equal(marcas('SISUINC', 'PRIO', 'PETREQ', 'AUTOTEC', 'DB2_LOCK'), FLAG.SISU | FLAG.PRIO | FLAG.PETREQ | FLAG.AUTO_NOTICE | FLAG.DB2_LOCK);
  assert.deepEqual([marcas('RPROC'), marcas('REPROC')], [FLAG.REPROCESS, FLAG.REPROCESS]);
  assert.deepEqual([marcas('IA_FAIL'), marcas('HITL_IA_FAIL')], [FLAG.IA_FAIL_TAG, FLAG.IA_FAIL_TAG]);
  assert.deepEqual([marcas('IA_SOLVED_OK'), marcas('OTRA_IA_SOLVED')], [FLAG.IA_SOLVED, 0]);
});

test('vendorOf: con prefijo, solo con un Jira, con texto libre y vacío', () => {
  assert.deepEqual(vendorOf('TEC: algo'), { type: 'TEC', project: '', key: '' });
  assert.deepEqual(vendorOf('SGA-12'), { type: 'JIRA', project: 'SGA', key: 'SGA-12' });
  assert.deepEqual(vendorOf('pendiente del proveedor'), { type: 'OTRO', project: '', key: '' });
  assert.deepEqual([vendorOf('').type, vendorOf(undefined).type], ['', '']);
});

test('statusHistory: los cambios se recorren por su hora, aunque lleguen desordenados o a la vez', () => {
  const h = statusHistory(audit(['12:00', 'ana', 'Status: In Progress → Resolved'], ['10:00', 'ana', 'Status: Assigned → In Progress'], ['10:00', 'luis', 'Status: Assigned → In Progress']),
    { reported: at('2026-01-01 09:00:00'), modified: at('2026-01-01 12:00:00'), openNow: false, at });
  assert.deepEqual([h.start, h.resolvedBy, h.time.work], [60, ['ana'], 120]);
});

test('readIssue: reabierta, sin texto de resolución o con él', () => {
  const reabierta = readIssue(filaDeRemedy({ INCIDENTNUMBER: 'INC1', REPORTEDDATE: '2026-01-01 09:00:00', STATUS: 'ASSIGNED', RESOLUTION: '',
    AUDIT_DETAIL: audit(['10:00', 'ana', 'Status: Assigned → Resolved'], ['11:00', 'ana', 'Status: Resolved → Assigned']) }), BASE);
  assert.equal(Boolean(reabierta.flags & FLAG.REOPENED) && Boolean(reabierta.flags & FLAG.NO_RESOLUTION), true);
  const resuelta = readIssue(filaDeRemedy({ INCIDENTNUMBER: 'INC2', REPORTEDDATE: '2026-01-01 09:00:00', STATUS: 'CLOSED', RESOLUTION: 'Hecho' }), BASE);
  assert.deepEqual([resuelta.flags & FLAG.REOPENED, resuelta.flags & FLAG.NO_RESOLUTION], [0, 0]);
});

test('statusHistory: un cambio al mismo estado no es una actuación', () => {
  const h = statusHistory(audit(['10:00', 'robot', 'Status: New → Assigned'], ['11:00', 'ana', 'Status: Assigned → Assigned'], ['12:00', 'ana', 'Status: Assigned → In Progress']),
    { reported: at('2026-01-01 09:00:00'), modified: at('2026-01-01 12:00:00'), openNow: true, at });
  assert.equal(h.first, 180);
});

test('statusHistory: los cambios de una misma hora se recorren en el orden en que llegan', () => {
  const h = statusHistory(audit(['10:00', 'ana', 'Status: Assigned → In Progress'], ['10:00', 'ana', 'Status: In Progress → Resolved']),
    { reported: at('2026-01-01 09:00:00'), modified: at('2026-01-01 10:00:00'), openNow: false, at });
  assert.deepEqual([h.start, h.first, h.resolvedBy], [60, 60, ['ana']]);
});

test('statusHistory: cerrada ahora, el último estado abierto no suma tiempo hasta el último movimiento, y pasar de Asignada a En curso no es reabrir', () => {
  const h = statusHistory(audit(['10:00', 'robot', 'Status: New → Assigned'], ['11:00', 'ana', 'Status: Assigned → In Progress']),
    { reported: at('2026-01-01 09:00:00'), modified: at('2026-01-01 12:00:00'), openNow: false, at });
  assert.deepEqual([h.time.queue, h.time.work, h.reopened], [60, 0, false]);
});

test('statusHistory: la primera actuación y el primer paso a En curso a la hora de apertura son cero y no se pisan después', () => {
  const h = statusHistory(audit(['10:00', 'robot', 'Status: New → Assigned'], ['10:00', 'ana', 'Status: Assigned → In Progress'], ['11:00', 'ana', 'Status: In Progress → Pending'], ['12:00', 'ana', 'Status: Pending → In Progress']),
    { reported: at('2026-01-01 10:00:00'), modified: at('2026-01-01 12:00:00'), openNow: true, at });
  assert.deepEqual([h.first, h.start], [0, 0]);
});

test('statusHistory: un estado que dura cero minutos no deja tramo', () => {
  const h = statusHistory(audit(['10:00', 'robot', 'Status: New → Assigned'], ['11:00', 'ana', 'Status: Assigned → In Progress'], ['11:00', 'ana', 'Status: In Progress → Pending'], ['12:00', 'ana', 'Status: Pending → Resolved']),
    { reported: at('2026-01-01 10:00:00'), modified: at('2026-01-01 12:00:00'), openNow: false, at });
  assert.deepEqual(h.spans.map(([, , tipo]) => tipo), ['queue', 'other']);
});

test('readIssue: lo hecho y las notas públicas a la hora cero del año cuentan', () => {
  const i = readIssue(filaDeRemedy({ INCIDENTNUMBER: 'INC1', REPORTEDDATE: '2026-01-01 00:00:00', STATUS: 'ASSIGNED',
    AUDIT_DETAIL: '2026-01-01 00:00:00.000 - ana - Status: New → Assigned', WORKLOG_DETAIL: '2026-01-01 00:00:00.000 - ana - Os enviamos la solución' }), BASE);
  assert.deepEqual([i.actions, i.publicNotes.map(([t, who]) => [t, who])], [[[0, 'ana'], [0, 'ana']], [[0, 'ana']]]);
});
