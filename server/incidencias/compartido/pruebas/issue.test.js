import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alMinuto, categorizacionDe, historialDeEstado } from '../ayudantes-issue.js';
import { cambiosDeEstado, issueDe, notasDeTrabajo, recortar } from '../issue.js';
import { fila } from './ayudantes.js';

for (const [resumen, centro, texto] of [
  ['100998 Alta ECOM ZARA ES13 EWMS - PO no cierra', '100998', 'ECOM ZARA ES13 EWMS - PO no cierra'],
  ['100813 Crítica Sorter', '100813', 'Sorter'],
  ['100813 critico Sorter', '100813', 'Sorter'],
  ['100813 CRITICAL Sorter', '100813', 'Sorter'],
  ['100813 high Sorter', '100813', 'Sorter'],
  ['100813 Média Sorter', '100813', 'Sorter'],
  ['100813 media Sorter', '100813', 'Sorter'],
  ['100813 medium Sorter', '100813', 'Sorter'],
  ['100813 baja Sorter', '100813', 'Sorter'],
  ['100813 baixa Sorter', '100813', 'Sorter'],
  ['100813 low Sorter', '100813', 'Sorter'],
  ['100813 Altavoz roto', '100813', 'Altavoz roto'],
  ['101117 ECOM ZARA TR 382', '101117', 'ECOM ZARA TR 382'],
  ['101117 Alta', '101117', '101117 Alta'],
  ['10111 Alta corto', '', '10111 Alta corto'],
  ['[COMMS] 100362 Baja PAQUETERIA', '', '[COMMS] 100362 Baja PAQUETERIA'],
  ['  Sin código  ', '', 'Sin código'],
]) {
  test(`«${resumen}»: centro «${centro}» y título «${texto}»`, () => assert.deepEqual([issueDe(fila({ SUMMARY: resumen })).center, issueDe(fila({ SUMMARY: resumen })).text], [centro, texto]));
}

for (const [etiquetas, sisu, prio] of [['SIGLO_TIP_SOL=1; SISUINC;PRIO', true, true], ['SIGLO_TIP_SOL=1', false, false], ['PRIO=1', false, true], ['SISUINCX;XPRIO', false, false], ['SISUINC ;PRIO ', true, true], ['', false, false]]) {
  test(`las etiquetas «${etiquetas}»: SISU ${sisu} y priorizada ${prio}`, () => assert.deepEqual([issueDe(fila({ TAGS: etiquetas })).sisu, issueDe(fila({ TAGS: etiquetas })).prio], [sisu, prio]));
}

test('una issue con todo lo que trae la fila', () => assert.deepEqual(issueDe(fila({
  INCIDENTNUMBER: 'INC9', SUMMARY: '100537 Baja PDA sin red', PRIORITY: 'LOW', STATUS: 'PENDING', STATUSREASON: 'Proveedor', ASSIGNEE: 'ANA', ASSIGNEDGROUP: 'AYS SOPORTE', TAGS: 'SISUINC',
  LASTRESOLUTIONDATE: '2026-10-21 18:30:59.000', NOTES: 'No va', CATEGORIZATIONTIER1: 'ECOM', CATEGORIZATIONTIER3: 'EWMS', RESOLUTION: 'Hecho', VENDORTICKETNUMBER: 'TEC: SISUPAC-1', CHILDREQUEST: 'INC8', LINKREMEDY: 'https://remedy/INC9',
  AUDIT_DETAIL: '2026-10-21 05:00:46.000 - X - Status: Assigned → Pending', WORKLOG_DETAIL: '2026-10-21 14:40:00.000 - ANA - Llamada',
})), {
  id: 'INC9', center: '100537', text: 'PDA sin red', summary: '100537 Baja PDA sin red', priority: 'LOW', status: 'PENDING', reason: 'Proveedor', assignee: 'ANA', group: 'AYS SOPORTE', tags: 'SISUINC', sisu: true, prio: false,
  reported: '2026-10-20 09:00', modified: '2026-10-21 13:10', resolved: '2026-10-21 18:30', notes: 'No va', category: 'ECOM › EWMS',
  categorization: { product: ['ECOM', '', 'EWMS'], productName: '', operational: '' }, serviceType: '', resolution: 'Hecho', vendorTicket: 'TEC: SISUPAC-1', related: 'INC8', parent: '', children: [], link: 'https://remedy/INC9',
  changes: [['2026-10-21 05:00', 'Assigned', 'Pending']], history: [{ at: '2026-10-21 05:00', from: { status: 'Assigned', who: null, reason: '' }, to: { status: 'Pending', who: null, reason: '' } }],
  worklog: [{ at: '2026-10-21 14:40', who: 'ANA', text: 'Llamada' }],
}));

test('una fila de Remedy trae además la categorización entera, el tipo de servicio y su recurrencia', () => {
  const deRemedy = issueDe(fila({ PRODUCTTIER1: ' AYS CENTRO ', PRODUCTTIER2: 'SGA', PRODUCTTIER3: '', PRODUCTNAME: ' EWMS ', OPERATIONAL: ' BUG DEL SISTEMA ', SERVICETYPE: ' User Service Restoration ', PARENT: ' INC1 ', CHILDREN: ' INC3 | INC4 ||' }));
  assert.deepEqual([deRemedy.categorization, deRemedy.serviceType, deRemedy.parent, deRemedy.children], [{ product: ['AYS CENTRO', 'SGA', ''], productName: 'EWMS', operational: 'BUG DEL SISTEMA' }, 'User Service Restoration', 'INC1', ['INC3', 'INC4']]);
});

test('una fila del CSV, sin esas columnas: los tres niveles son los de producto y lo demás, vacío', () => {
  assert.deepEqual(categorizacionDe(fila({ CATEGORIZATIONTIER1: ' AYS CENTRO ', CATEGORIZATIONTIER2: 'SGA', CATEGORIZATIONTIER3: null })), { product: ['AYS CENTRO', 'SGA', ''], productName: '', operational: '' });
  assert.deepEqual(categorizacionDe({ PRODUCTTIER1: 'A' }), { product: ['A', '', ''], productName: '', operational: '' });
  const delCsv = issueDe(fila());
  assert.deepEqual([delCsv.serviceType, delCsv.parent, delCsv.children], ['', '', []]);
});

const lugar = (historial) => historial.map(({ from, to }) => [from.status, from.who, from.reason, to.status, to.who, to.reason]);

test('el histórico: de la cola a una persona y después a En curso, con quién en cada paso y al minuto', () => assert.deepEqual(historialDeEstado([
  '2026-12-05 10:30:59.000 - escritura - Status: Assigned → In Progress',
  '2026-12-05 10:00:00.000 - escritura - Assignee:  → Ana López',
].join(' | '), 'IN_PROGRESS'), [
  { at: '2026-12-05 10:00', from: { status: 'Assigned', who: '', reason: '' }, to: { status: 'Assigned', who: 'Ana López', reason: '' } },
  { at: '2026-12-05 10:30', from: { status: 'Assigned', who: 'Ana López', reason: '' }, to: { status: 'In Progress', who: 'Ana López', reason: '' } },
]));

test('el histórico: el motivo de Pendiente va con su cambio de estado, no es un paso aparte; al salir de Pendiente, sin motivo', () => assert.deepEqual(lugar(historialDeEstado([
  '2026-12-07 18:00:00.000 - escritura - Status: In Progress → Pending',
  '2026-12-07 18:00:00.000 - escritura - Status_Reason:  → Third Party Vendor Action Reqd',
  '2026-12-07 17:00:00.000 - escritura - Assignee:  → Javi',
  '2026-12-08 09:00:00.000 - escritura - Status: Pending → In Progress',
  '2026-12-08 09:00:00.000 - escritura - Status_Reason: Third Party Vendor Action Reqd → ',
].join(' | '), 'IN_PROGRESS')), [
  ['In Progress', '', '', 'In Progress', 'Javi', ''],
  ['In Progress', 'Javi', '', 'Pending', 'Javi', 'Third Party Vendor Action Reqd'],
  ['Pending', 'Javi', 'Third Party Vendor Action Reqd', 'In Progress', 'Javi', ''],
]));

test('el histórico: un motivo que cambia en otro instante no es un paso, pero lo lleva el siguiente; el mismo estado conserva su motivo', () => assert.deepEqual(lugar(historialDeEstado([
  '2026-12-07 18:00:00.000 - x - Status: In Progress → Pending',
  '2026-12-07 18:05:00.000 - x - Status_Reason: Client Action Required → Third Party Vendor Action Reqd',
  '2026-12-07 18:10:00.000 - x - Status: Pending → Pending',
].join(' | '), 'PENDING')), [
  ['In Progress', null, 'Client Action Required', 'Pending', null, ''],
  ['Pending', null, 'Third Party Vendor Action Reqd', 'Pending', null, 'Third Party Vendor Action Reqd'],
]));

test('el histórico: sin cambios de responsable no se sabe de quién era (who null); sin auditoría, vacío', () => {
  assert.deepEqual(lugar(historialDeEstado('2026-10-02 09:00:00.000 - ana - Status: Assigned → In Progress | 2026-10-03 09:00:00.000 - ana - Status: In Progress → Pending', 'PENDING')), [
    ['Assigned', null, '', 'In Progress', null, ''],
    ['In Progress', null, '', 'Pending', null, ''],
  ]);
  assert.deepEqual([historialDeEstado('', 'ASSIGNED'), historialDeEstado(undefined, 'ASSIGNED')], [[], []]);
});

test('el histórico: un responsable que se quita vuelve a la cola; lo que no es estado ni responsable no cuenta', () => assert.deepEqual(
  historialDeEstado('2026-12-05 11:00:00.000 - x - Assignee: Ana López → | 2026-12-05 10:59:00.000 - x - Vendor Ticket Number:  → SISUPAC-1 | 2026-12-05 10:00:00.000 - x - Assignee: Luis → Ana López', 'ASSIGNED').map(({ from, to }) => [from.status, from.who, to.who]),
  [['ASSIGNED', 'Luis', 'Ana López'], ['ASSIGNED', 'Ana López', '']],
));

test('el histórico: responsable y estado de la misma escritura van primero el responsable, vengan como vengan', () => {
  const misma = (uno, otro) => `2026-12-05 21:20:25.252 - x - ${uno} | 2026-12-05 21:20:25.252 - x - ${otro}`;
  const esperado = [['Assigned', '', '', 'Assigned', 'Javi', ''], ['Assigned', 'Javi', '', 'In Progress', 'Javi', '']];
  assert.deepEqual([lugar(historialDeEstado(misma('Status: Assigned → In Progress', 'Assignee:  → Javi'), 'IN_PROGRESS')), lugar(historialDeEstado(misma('Assignee:  → Javi', 'Status: Assigned → In Progress'), 'IN_PROGRESS'))], [esperado, esperado]);
});

test('el histórico: la fecha y los valores, sin espacios alrededor', () => assert.deepEqual(historialDeEstado(' 2026-12-05 10:00:00.000 - x -  Assignee:  Luis  →  Ana  ', 'ASSIGNED'), [
  { at: '2026-12-05 10:00', from: { status: 'ASSIGNED', who: 'Luis', reason: '' }, to: { status: 'ASSIGNED', who: 'Ana', reason: '' } },
]));

test('el histórico de una issue: sin cambios de estado, el de la fila', () => assert.deepEqual(issueDe(fila({ STATUS: 'PENDING', AUDIT_DETAIL: '2026-12-05 10:00:00.000 - x - Assignee: Luis → Ana' })).history, [
  { at: '2026-12-05 10:00', from: { status: 'PENDING', who: 'Luis', reason: '' }, to: { status: 'PENDING', who: 'Ana', reason: '' } },
]));

test('al minuto', () => assert.deepEqual([alMinuto('2026-10-01 08:00:12.000'), alMinuto('')], ['2026-10-01 08:00', '']));

test('los cambios de estado de la auditoría, y nada más', () => {
  const auditoria = '2026-09-30 04:27:46.000 - robot.siglo - Urgency: 2-High → 2-High | 2026-09-30 05:00:46.000 - X - Status:  Assigned  →  In Progress  | 2026-10-01 12:16:15.000 - Y - Status: In Progress → Resolved';
  assert.deepEqual(cambiosDeEstado(auditoria), [['2026-09-30 05:00', 'Assigned', 'In Progress'], ['2026-10-01 12:16', 'In Progress', 'Resolved']]);
  assert.deepEqual([cambiosDeEstado(''), cambiosDeEstado('Status: A → B')], [[], []]);
});

test('las notas de trabajo, por orden real y al minuto, sin espacios alrededor', () => assert.deepEqual(notasDeTrabajo('2026-10-22 20:24:50.000 -  ANA  - [DIAGNOSTICO] El bueno  | 2026-10-22 20:24:05.000 - ANA - [DIAGNOSTICO] El viejo'), [
  { at: '2026-10-22 20:24', who: 'ANA', text: '[DIAGNOSTICO] El viejo' },
  { at: '2026-10-22 20:24', who: 'ANA', text: '[DIAGNOSTICO] El bueno' },
]));

test('sin notas de trabajo, ninguna', () => assert.deepEqual(notasDeTrabajo(''), []));

test('cada nota, sin espacios de más en su fecha, su autor ni su texto', () => assert.deepEqual(notasDeTrabajo(' 2026-10-22 20:24:50.000  -  ANA  -   [DIAGNOSTICO] Uno  '), [{ at: '2026-10-22 20:24', who: 'ANA', text: '[DIAGNOSTICO] Uno' }]));

test('de las notas de trabajo, las 120 últimas', () => {
  const notas = notasDeTrabajo(Array.from({ length: 121 }, (_, k) => `${new Date(Date.UTC(2026, 9, 22, 0, k)).toISOString().replace('T', ' ').replace('Z', '')} - ANA - nota ${k}`).join(' | '));
  assert.deepEqual([notas.length, notas[0].text, notas.at(-1).text], [120, 'nota 1', 'nota 120']);
});

for (const [texto, largo] of [['x[RESOLUCION] '.padEnd(1001, 'x'), 1000], ['[RESOLUCION] '.padEnd(20_000, 'x'), 20_000], ['[RESOLUCION] '.padEnd(20_001, 'x'), 20_000], ['x'.repeat(1000), 1000], ['x'.repeat(1001), 1000], ['', 0]]) {
  test(`una nota de ${texto.length} caracteres se queda en ${largo}`, () => assert.equal(recortar(texto).length, largo));
}

test('la categoría, por niveles', () => assert.deepEqual([issueDe(fila({ CATEGORIZATIONTIER1: 'ECOM', CATEGORIZATIONTIER2: 'ZARA', CATEGORIZATIONTIER3: 'EWMS' })).category, issueDe(fila({ CATEGORIZATIONTIER2: 'ZARA' })).category, issueDe(fila()).category], ['ECOM › ZARA › EWMS', 'ZARA', '']));
