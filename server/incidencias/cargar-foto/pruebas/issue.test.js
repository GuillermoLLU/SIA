import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alMinuto, cambiosDeEstado, issueDe, notasDeTrabajo, recortar } from '../ayudantes-issue.js';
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
  SERVICETYPE: 'USER_SERVICE_REQUEST', PRODUCTCATEGORIZATIONTIER1: 'AYS ES13-ILLESCAS ECOM ZARA', PRODUCTCATEGORIZATIONTIER2: 'ECOM ZARA ES13', PRODUCTCATEGORIZATIONTIER3: 'EWMS', PRODUCTNAME: 'QA9-GESTIÓN',
  AUDIT_DETAIL: '2026-10-21 05:00:46.000 - X - Status: Assigned → Pending', WORKLOG_DETAIL: '2026-10-21 14:40:00.000 - ANA - Llamada',
})), {
  id: 'INC9', center: '100537', text: 'PDA sin red', priority: 'LOW', status: 'PENDING', reason: 'Proveedor', assignee: 'ANA', group: 'AYS SOPORTE', sisu: true, prio: false,
  reported: '2026-10-20 09:00', modified: '2026-10-21 13:10', resolved: '2026-10-21 18:30', notes: 'No va', category: 'ECOM › EWMS', module: 'EWMS', service: 'USER_SERVICE_REQUEST', product: { warehouse: 'AYS ES13-ILLESCAS ECOM ZARA', sga: 'ECOM ZARA ES13', system: 'EWMS', name: 'QA9-GESTIÓN' }, resolution: 'Hecho', vendorTicket: 'TEC: SISUPAC-1', related: 'INC8', link: 'https://remedy/INC9',
  changes: [['2026-10-21 05:00', 'Assigned', 'Pending']], worklog: [{ at: '2026-10-21 14:40', who: 'ANA', text: 'Llamada' }],
}));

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

test('un CSV sin el tipo ni la categorización de producto se carga igual: quedan vacíos', () => assert.deepEqual([issueDe(fila()).service, issueDe(fila()).product], ['', { warehouse: '', sga: '', system: '', name: '' }]));

test('sin la columna de las notas de trabajo, la issue no trae notas de Remedy (ni vacías); con la columna vacía, ninguna', () => {
  const { WORKLOG_DETAIL, ...sinNotas } = fila();
  assert.deepEqual(['worklog' in issueDe(sinNotas), issueDe(sinNotas).worklog, issueDe(fila({ WORKLOG_DETAIL })).worklog], [true, undefined, []]);
});
