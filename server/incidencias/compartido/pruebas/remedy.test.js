import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comoEnLaConsulta, motivoComoEnLaConsulta, consultaDeLaFoto, consultaDeResueltas, cuentaEnLaFoto, desdeHace, desdeLaSemana, detalle, familiaDe, filaDe, horaLocal, porNumero, porNumeros, trozos, vigente } from '../ayudantes-remedy.js';
import { escrituraEnRemedy, fotoDeRemedy, lecturaDeRemedy } from '../remedy.js';
import { remedyFalso } from './ayudantes.js';
import { INCIDENCIA_DE_REMEDY } from './constantes.js';

const iso = (local) => new Date(local).toISOString();

test('la hora de la API, en la hora local de la consulta; sin fecha o mala, vacía', () => assert.deepEqual(
  [horaLocal(iso('2026-12-01T09:05:03.020')), horaLocal(iso('2026-02-03T10:15:30.000')), horaLocal(null), horaLocal(''), horaLocal('no')],
  ['2026-12-01 09:05:03.020', '2026-02-03 10:15:30.000', '', '', ''],
));

test('los valores de Helix, como en la consulta', () => assert.deepEqual([comoEnLaConsulta(' In Progress '), comoEnLaConsulta('High'), comoEnLaConsulta(undefined)], ['IN_PROGRESS', 'HIGH', '']));

test('las notas y el historial, como en la consulta: por fecha, al revés las notas, y sin las que no tienen fecha', () => {
  const entradas = [
    { at: iso('2026-12-01T08:55:00'), who: ' ana ', text: ' [ANALISIS] Mirado ' },
    { at: null, who: 'x', text: 'sin fecha' },
    { at: iso('2026-12-01T08:50:00'), who: 'ana', text: '[SITUACION INICIAL] No imprime' },
  ];
  assert.deepEqual([detalle(entradas, true), detalle(entradas, false), detalle([], true)], [
    '2026-12-01 08:55:00.000 - ana - [ANALISIS] Mirado | 2026-12-01 08:50:00.000 - ana - [SITUACION INICIAL] No imprime',
    '2026-12-01 08:50:00.000 - ana - [SITUACION INICIAL] No imprime | 2026-12-01 08:55:00.000 - ana - [ANALISIS] Mirado',
    '',
  ]);
});

test('la foto guarda las resueltas desde el principio del día de hace una semana', () => assert.equal(desdeLaSemana(new Date('2026-12-05T10:30:00')), iso('2026-11-28T00:00:00')));

test('las consultas: las del grupo abiertas o resueltas desde una fecha, y varias incidencias de una vez', () => assert.deepEqual(
  [consultaDeLaFoto('2026-11-28T00:00:00.000Z'), porNumeros(['INC1', 'IN"C2'], 'Incident Number'), porNumeros(['INC1'], 'Request ID01')],
  ['\'Assigned Group\' = "AYS SOPORTE" AND (\'Status\' < "Resolved" OR \'Last Resolved Date\' >= "2026-11-28T00:00:00.000Z")', '\'Incident Number\' = "INC1" OR \'Incident Number\' = "IN""C2"', '\'Request ID01\' = "INC1"'],
));

test('en trozos', () => assert.deepEqual([trozos([1, 2, 3, 4, 5], 2), trozos([1, 2], 2), trozos([], 2)], [[[1, 2], [3, 4], [5]], [[1, 2]], []]));

test('las entradas de cada número, sin las de otros; los que no tienen ninguna, vacíos', () => assert.deepEqual(
  [...porNumero(['INC1', 'INC2'], [{ n: 'INC1', v: 1 }, { n: 'INC9', v: 2 }, { n: 'INC1', v: 3 }], 'n')],
  [['INC1', [{ n: 'INC1', v: 1 }, { n: 'INC1', v: 3 }]], ['INC2', []]],
));

test('la recurrencia: de quién es hija y sus hijas; sin ellas, vacía', () => assert.deepEqual(
  [familiaDe([{ 'Request ID02': 'INC1' }], [{ 'Request ID01': 'INC3' }, { 'Request ID01': 'INC4' }]), familiaDe([], [])],
  [{ parent: 'INC1', children: ['INC3', 'INC4'] }, { parent: '', children: [] }],
));

test('una incidencia de Remedy es la fila de la consulta que ya entiende SIA', () => assert.deepEqual(filaDe(INCIDENCIA_DE_REMEDY, [
  { 'Submit Date': iso('2026-12-01T08:50:00'), 'Work Log Submitter': 'ana', 'Detailed Description': '[SITUACION INICIAL] No imprime' },
  { 'Submit Date': iso('2026-12-01T08:55:00'), 'Work Log Submitter': 'ana', 'Detailed Description': '[ANALISIS] Mirado' },
], [
  { 'Create Date': iso('2026-12-01T09:00:00'), User: 'ana', Log: 'Status: Assigned → In Progress' },
  { 'Create Date': iso('2026-12-01T08:20:00'), User: 'ana', Log: 'Assignee:  → Ana' },
], { parent: 'INC0', children: ['INC2', 'INC3'] }), {
  INCIDENTNUMBER: 'INC1', SUMMARY: '900101 Alta No imprime', NOTES: 'Detalle', TAGS: 'SISUINC', PRIORITY: 'HIGH', STATUS: 'IN_PROGRESS', STATUSREASON: '', ASSIGNEE: 'Ana', ASSIGNEDGROUP: 'AYS SOPORTE',
  REPORTEDDATE: '2026-12-01 08:10:00.000', LASTMODIFIEDDATE: '2026-12-01 09:00:00.000', LASTRESOLUTIONDATE: '',
  CATEGORIZATIONTIER1: 'AYS CENTRO', CATEGORIZATIONTIER2: 'SGA', CATEGORIZATIONTIER3: 'Expediciones', PRODUCTTIER1: 'AYS CENTRO', PRODUCTTIER2: 'SGA', PRODUCTTIER3: 'Expediciones',
  PRODUCTNAME: 'EWMS', OPERATIONAL: 'BUG DEL SISTEMA', SERVICETYPE: 'User Service Restoration', PARENT: 'INC0', CHILDREN: 'INC2|INC3',
  RESOLUTION: 'Hecho', VENDORTICKETNUMBER: 'SISUPAC-1', CHILDREQUEST: 'INC8', LINKREMEDY: '',
  AUDIT_DETAIL: '2026-12-01 08:20:00.000 - ana - Assignee:  → Ana | 2026-12-01 09:00:00.000 - ana - Status: Assigned → In Progress',
  WORKLOG_DETAIL: '2026-12-01 08:55:00.000 - ana - [ANALISIS] Mirado | 2026-12-01 08:50:00.000 - ana - [SITUACION INICIAL] No imprime',
}));

test('cuentan las abiertas y las resueltas o cerradas; las canceladas o nuevas, no', () => assert.deepEqual(
  ['ASSIGNED', 'IN_PROGRESS', 'PENDING', 'RESOLVED', 'CLOSED', 'CANCELLED', 'NEW'].map((status) => cuentaEnLaFoto({ status })),
  [true, true, true, true, true, false, false],
));

test('la foto leída vale 5 minutos y es de su conexión', () => assert.deepEqual(
  [vigente({ clave: 'a', at: 0 }, 'a', 299_999), vigente({ clave: 'a', at: 0 }, 'a', 300_000), vigente({ clave: 'a', at: 0 }, 'b', 1), vigente(null, 'a', 1)],
  [true, false, false, false],
));

test('la foto de Remedy: las del grupo de la última semana, con sus notas, su historial y su recurrencia, de ahora', async () => {
  const remedy = remedyFalso({
    'HPD:IncidentInterface': [INCIDENCIA_DE_REMEDY, { ...INCIDENCIA_DE_REMEDY, 'Incident Number': 'INC2', Status: 'Cancelled' }, { 'Incident Number': 'INC3', Status: 'Assigned' }],
    'HPD:WorkLog': [{ 'Incident Number': 'INC1', 'Submit Date': iso('2026-12-01T08:50:00'), 'Work Log Submitter': 'ana', 'Detailed Description': '[ANALISIS] Mirado' }],
    'HPD:HelpDesk_AuditLogSystem': [{ 'Incident Number': 'INC3', 'Create Date': iso('2026-12-01T09:00:00'), User: 'ana', Log: 'Status: New → Assigned' }],
    'HPD:Associations': [{ 'Request ID01': 'INC3', 'Request ID02': 'INC1' }],
  });
  const { taken, issues } = await fotoDeRemedy(remedy, new Date('2026-12-05T10:30:00'));
  assert.deepEqual([taken, issues.map(({ id, status, parent, children }) => [id, status, parent, children])], [iso('2026-12-05T10:30:00'), [['INC1', 'IN_PROGRESS', '', ['INC3']], ['INC3', 'ASSIGNED', 'INC1', []]]]);
  assert.deepEqual([issues[0].worklog, issues[1].changes], [[{ at: '2026-12-01 08:50', who: 'ana', text: '[ANALISIS] Mirado' }], [['2026-12-01 09:00', 'New', 'Assigned']]]);
  assert.deepEqual(remedy.consultas[0], ['HPD:IncidentInterface', consultaDeLaFoto(iso('2026-11-28T00:00:00'))]);
});

test('las notas, el historial y las relaciones se piden de 40 en 40 incidencias', async () => {
  const numeros = Array.from({ length: 41 }, (_, n) => `INC${n}`);
  const remedy = remedyFalso({ 'HPD:IncidentInterface': numeros.map((numero) => ({ 'Incident Number': numero, Status: 'Assigned' })) });
  assert.equal((await fotoDeRemedy(remedy, new Date('2026-12-05T10:30:00'))).issues.length, 41);
  const porFormulario = (formulario) => remedy.consultas.filter(([de]) => de === formulario).map(([, consulta]) => consulta.split(' OR ').length).sort((a, b) => b - a);
  assert.deepEqual([porFormulario('HPD:WorkLog'), porFormulario('HPD:HelpDesk_AuditLogSystem'), porFormulario('HPD:Associations')], [[40, 1], [40, 1], [40, 40, 1, 1]]);
});

test('sin incidencias, una foto vacía de ahora sin más consultas', async () => {
  const remedy = remedyFalso({});
  assert.deepEqual([await fotoDeRemedy(remedy, new Date('2026-12-05T10:30:00')), remedy.consultas.length], [{ taken: iso('2026-12-05T10:30:00'), issues: [] }, 1]);
});

const escritura = (clave, fallos) => {
  const remedy = remedyFalso({}, { clave }, fallos);
  const foto = { caducadas: 0, caducar: () => { foto.caducadas += 1; } };
  return { remedy, foto, enRemedy: escrituraEnRemedy(remedy, foto) };
};

test('escribir: cambia una incidencia, le añade una nota de trabajo o la relaciona, y la foto caduca, para que se vea ya', async () => {
  const { remedy, foto, enRemedy } = escritura('http://remedy · ana');
  assert.deepEqual([await enRemedy.cambiar('INC1', { Assignee: 'Ana López' }), await enRemedy.anotar('INC2', { 'Detailed Description': 'Hola' }), await enRemedy.relacionar('INC3', 'INC1')], [true, true, true]);
  assert.deepEqual([remedy.escritas, foto.caducadas], [[['updateIncident', 'INC1', { Assignee: 'Ana López' }], ['addWorklog', 'INC2', { 'Detailed Description': 'Hola' }], ['relate', 'INC3', 'INC1']], 3]);
});

test('sin conexión con Remedy no se escribe nada y la foto sigue', async () => {
  const { remedy, foto, enRemedy } = escritura(null);
  assert.deepEqual([await enRemedy.cambiar('INC1', {}), await enRemedy.anotar('INC1', {}), await enRemedy.relacionar('INC1', 'INC2'), remedy.escritas, foto.caducadas], [false, false, false, [], 0]);
});

test('si Remedy no lo acepta, el error llega a quien escribe y la foto sigue', async () => {
  const fallo = new Error('Remedy dice que no.');
  const { foto, enRemedy } = escritura('http://remedy · ana', { updateIncident: fallo, addWorklog: fallo });
  await assert.rejects(enRemedy.cambiar('INC1', {}), fallo);
  await assert.rejects(enRemedy.anotar('INC1', {}), fallo);
  assert.equal(foto.caducadas, 0);
});

test('el motivo de estado de Helix, como en la consulta: lo que no es letra ni número, un guion bajo', () => assert.deepEqual(
  [motivoComoEnLaConsulta(' Third Party Vendor Action Reqd '), motivoComoEnLaConsulta('Customer Follow-Up Required'), motivoComoEnLaConsulta('THIRD_PARTY_VENDOR_ACTION_REQD'), motivoComoEnLaConsulta(null), motivoComoEnLaConsulta('(Otro)')],
  ['THIRD_PARTY_VENDOR_ACTION_REQD', 'CUSTOMER_FOLLOW_UP_REQUIRED', 'THIRD_PARTY_VENDOR_ACTION_REQD', '', 'OTRO'],
));

test('la fila de una incidencia de Remedy lleva su motivo de estado como en la consulta', () => assert.equal(
  filaDe({ ...INCIDENCIA_DE_REMEDY, Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd' }, [], [], { parent: '', children: [] }).STATUSREASON,
  'THIRD_PARTY_VENDOR_ACTION_REQD',
));

test('las resueltas de los antecedentes: las del grupo resueltas o cerradas desde hace unos días', () => assert.deepEqual(
  [desdeHace(new Date('2026-12-05T10:30:00Z').getTime(), 30), consultaDeResueltas('2026-11-05T10:30:00.000Z')],
  ['2026-11-05T10:30:00.000Z', `'Assigned Group' = "AYS SOPORTE" AND ('Status' = "Resolved" OR 'Status' = "Closed") AND 'Last Resolved Date' >= "2026-11-05T10:30:00.000Z"`],
));

const CON_RECURRENCIA = {
  'HPD:IncidentInterface': [INCIDENCIA_DE_REMEDY, { 'Incident Number': 'INC2', Status: 'Resolved', 'Last Resolved Date': iso('2026-11-20T10:00:00') }],
  'HPD:WorkLog': [{ 'Incident Number': 'INC1', 'Submit Date': iso('2026-12-01T08:50:00'), 'Work Log Submitter': 'ana', 'Detailed Description': '[ANALISIS] Mirado' }],
  'HPD:Associations': [{ 'Request ID01': 'INC2', 'Request ID02': 'INC1' }],
};

test('leer de Remedy al momento: las relaciones de unas incidencias, y unas incidencias con sus notas y su familia', async () => {
  const remedy = remedyFalso(CON_RECURRENCIA);
  const lectura = lecturaDeRemedy(remedy);
  assert.deepEqual([...await lectura.relaciones(['INC1', 'INC2', 'INC9'])], [['INC1', { parent: '', children: ['INC2'] }], ['INC2', { parent: 'INC1', children: [] }], ['INC9', { parent: '', children: [] }]]);
  const halladas = await lectura.incidencias(['INC1', 'INC2', 'INC9']);
  assert.deepEqual([...halladas.keys()], ['INC1', 'INC2'], 'sin las que no existen');
  assert.deepEqual([halladas.get('INC1').worklog.map((n) => n.text), halladas.get('INC1').children, halladas.get('INC2').parent, halladas.get('INC2').status], [['[ANALISIS] Mirado'], ['INC2'], 'INC1', 'RESOLVED']);
});

test('sin conexión no se lee nada de Remedy: las relaciones, null; las incidencias, ninguna; las resueltas, null', async () => {
  const remedy = remedyFalso(CON_RECURRENCIA, { clave: null });
  const lectura = lecturaDeRemedy(remedy);
  assert.deepEqual([await lectura.relaciones(['INC1']), [...await lectura.incidencias(['INC1'])], await lectura.resueltas(90), remedy.consultas], [null, [], null, []]);
});

test('las resueltas del periodo, con su familia, valen 5 minutos por conexión y periodo', async () => {
  const conexion = { clave: 'http://remedy · ana' };
  const remedy = remedyFalso(CON_RECURRENCIA, conexion);
  let ahora = new Date('2026-12-05T10:30:00Z').getTime();
  const lectura = lecturaDeRemedy(remedy, () => ahora);
  const resueltas = await lectura.resueltas(30);
  assert.deepEqual([resueltas.map(({ id, parent, children }) => [id, parent, children]), remedy.consultas[0]], [
    [['INC1', '', ['INC2']], ['INC2', 'INC1', []]], ['HPD:IncidentInterface', consultaDeResueltas('2026-11-05T10:30:00.000Z')],
  ]);
  const consultas = () => remedy.consultas.filter(([formulario]) => formulario === 'HPD:IncidentInterface').length;
  ahora += 299_999;
  assert.deepEqual([await lectura.resueltas(30), consultas()], [resueltas, 1], 'la misma, sin volver a leer');
  await lectura.resueltas(7);
  conexion.clave = 'http://otro · ana';
  await lectura.resueltas(7);
  ahora += 300_000;
  await lectura.resueltas(7);
  assert.equal(consultas(), 4, 'otro periodo, otra conexión o pasados 5 minutos, se vuelve a leer');
});
