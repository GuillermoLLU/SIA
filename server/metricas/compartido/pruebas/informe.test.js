import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearInforme } from '../informe.js';
import { centreNames } from '../ayudantes-informe.js';
import { THEME_NAMES } from '../constantes-temas.js';
import { FLAG } from '../constantes-issue-de-remedy.js';
import { filaDelInforme, ticket } from './ayudantes-calculo.js';
import { AUDITORIA_ESCALADA, SIN_JIRA } from './constantes-calculo.js';
import { COMPANY } from '../constantes-empresas.js';
import { reasonOf } from '../motivo-de-pendiente.js';

test('solo el grupo, de cualquier año y sin avisos automáticos; textos en diccionarios con el 0 vacío', () => {
  const ds = crearInforme({ start: 2025 });
  ds.add(filaDelInforme());
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000002', ASSIGNEDGROUP: 'OTRO GRUPO' }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000003', REPORTEDDATE: '2025-12-31 23:59:00' }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000004', ASSIGNEE: '' }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000005', TAGS: 'AUTOTEC' }));
  const out = ds.build({ ...SIN_JIRA, file: 'issues.csv', generated: '2026-10-14 10:00' });
  assert.deepEqual(out.cols.id, [1, 3, 4]);
  assert.equal(out.meta.rows, 3);
  assert.equal(out.meta.total, 5);
  assert.equal(out.meta.start, 2025);
  assert.deepEqual(out.dict.person, ['', 'ANA LOPEZ']);
  assert.deepEqual(out.cols.as, [1, 1, 0]);
  assert.deepEqual(out.company, [2, 1]);
  assert.equal(out.meta.snapshot, out.cols.rep[0]);
  assert.deepEqual(out.themes, THEME_NAMES);
});

test('los pasos y las sesiones, por técnico: por usuario o por nombre; las cuentas de sistema no son de nadie', () => {
  const ds = crearInforme({ start: 2026 });
  const when = (h) => `2026-03-01 ${h}:00.000`;
  ds.add(filaDelInforme({
    AUDIT_DETAIL: [`${when('10:00')} - robot.siglo - Status: New → Assigned`, `${when('11:00')} - ANAL - Status: Assigned → Resolved`].join(' | '),
    WORKLOG_DETAIL: `${when('12:00')} - ANA LOPEZ - una nota`,
  }));
  const out = ds.build({ ...SIN_JIRA, file: 'x', generated: 'g' });
  const start = Date.UTC(2026, 2, 1, 11, 0) - Date.UTC(2026, 0, 1);
  assert.deepEqual(out.cols.sp, [[[0, start / 6e4, 1]]]);
  assert.deepEqual(out.sessions[1], [[start / 6e4, start / 6e4 + 60, 1 / 8]]);
  assert.deepEqual(out.sessions[0], []);
});

test('la primera y la última apertura, sin contar los avisos automáticos', () => {
  const ds = crearInforme({ start: 2024 });
  ds.add(filaDelInforme({ REPORTEDDATE: '2025-06-01 00:00:00' }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000002', REPORTEDDATE: '2026-10-13 12:00:00' }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000003', REPORTEDDATE: '2024-01-01 00:00:00', TAGS: 'AUTOTEC' }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000004', REPORTEDDATE: '2027-01-01 00:00:00', ASSIGNEDGROUP: 'OTRO' }));
  const { meta } = ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' });
  const at = (iso) => (Date.parse(`${iso}Z`) - Date.UTC(2024, 0, 1)) / 60000;
  assert.deepEqual([meta.first, meta.last], [at('2025-06-01T00:00:00'), at('2026-10-13T12:00:00')]);
});

test('el último cambio de cada incidencia, en minutos como la apertura', () => {
  const ds = crearInforme({ start: 2026 });
  ds.add(filaDelInforme({ LASTMODIFIEDDATE: '2026-03-02 10:00:00' }));
  const { cols, meta } = ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' });
  assert.equal(cols.lm[0] - cols.rep[0], 1440);
  assert.equal(meta.snapshot, cols.lm[0]);
});

test('resoluciones repetidas: solo las usadas 4 veces o más', () => {
  const ds = crearInforme({ start: 2026 });
  for (let n = 0; n < 4; n++) ds.add(filaDelInforme({ INCIDENTNUMBER: `INC00000000001${n}`, RESOLUTION: `Reinicio ${n}` }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000020', RESOLUTION: 'Otra cosa' }));
  const { cols, dict } = ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' });
  assert.deepEqual(cols.rz, [1, 1, 1, 1, 0]);
  assert.equal(dict.resol[1], 'reinicio #');
});

test('sin incidencias del grupo: error con estado 400', () => {
  const ds = crearInforme({ start: 2026 });
  ds.add(filaDelInforme({ ASSIGNEDGROUP: 'OTRO' }));
  assert.throws(() => ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' }), (e) => e.status === 400 && /No hay incidencias del grupo AYS SOPORTE/.test(e.message));
});

test('cada incidencia con su problema; se enseña la forma más escrita', () => {
  const ds = crearInforme({ start: 2026 });
  const titles = ['100001 High X - Cancelar pedidos', '100001 High X - Cancelar pedido', '100001 High X - Cancelar pedidos', '100001 High X', '100001 High X - Otro'];
  titles.forEach((SUMMARY, n) => ds.add(filaDelInforme({ INCIDENTNUMBER: `INC00000000003${n}`, SUMMARY })));
  const { cols, dict } = ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' });
  assert.deepEqual(cols.de, [1, 1, 1, 0, 2]);
  assert.deepEqual(dict.problem, ['', 'cancelar pedidos', 'otro']);
});

test('add dice si la incidencia entra en el informe (la misma regla que reportCount)', () => {
  const ds = crearInforme({ start: 2026 });
  assert.equal(ds.add(filaDelInforme()), true);
  assert.equal(ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000002', ASSIGNEDGROUP: 'OTRO GRUPO' })), false);
  assert.equal(ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000003', TAGS: 'AUTOTEC' })), false);
  assert.equal(ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000004', TAGS: 'SISUINC' })), true);
});

test('Pendiente de cliente: las veces que entró (nC) y nuestra última nota pública (pn) con su motivo (pm)', () => {
  const ds = crearInforme({ start: 2026 });
  const when = (h) => `2026-03-01 ${h}:00.000`;
  ds.add(filaDelInforme({
    STATUS: 'PENDING',
    AUDIT_DETAIL: [`${when('10:00')} - ANAL - Status_Reason:  → Client Action Required`, `${when('12:00')} - ANAL - Status_Reason: Client Action Required → `,
      `${when('13:00')} - ANAL - Status_Reason:  → Client Action Required`].join(' | '),
    WORKLOG_DETAIL: [`${when('10:05')} - ANA LOPEZ - ¿Nos podéis enviar una captura?`, `${when('10:30')} - ANA LOPEZ - [ANALISIS] interno`,
      `${when('11:00')} - pepe.centro - Os la adjunto`, `${when('13:05')} - ANA LOPEZ - Aplicado el workaround: ¿podéis validar?`,
      `${when('14:00')} - logsup.ia - Resumen de la IA`].join(' | '),
  }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000002', WORKLOG_DETAIL: `${when('09:00')} - pepe.centro - Hola` }));
  const out = ds.build({ ...SIN_JIRA, file: 'x', generated: 'g' });
  const at = (h) => (Date.UTC(2026, 2, 1, Number(h.slice(0, 2)), Number(h.slice(3))) - Date.UTC(2026, 0, 1)) / 6e4;
  assert.deepEqual(out.cols.nC, [2, 0]);
  assert.deepEqual(out.cols.pn, [at('13:05'), -1]);
  assert.deepEqual(out.cols.pm, [2, 0]);
  assert.equal(out.pendingReasons[2], 'Validación de solución/workaround');
});

test('el problema común de cada incidencia (pc), por el título y la descripción, con sus nombres', () => {
  const ds = crearInforme({ start: 2026 });
  ds.add(filaDelInforme({ SUMMARY: '100711 High PAQUETERIA - Limpiar puesto paletizado', NOTES: 'Teléfono Contacto: 1\nHola' }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000002', SUMMARY: 'Algo', NOTES: 'Contact Phone: 1\nHello' }));
  const out = ds.build({ ...SIN_JIRA, file: 'x', generated: 'g' });
  assert.equal(out.problems[out.cols.pc[0]], 'Puesto de paletizado (limpiar o liberar)');
  assert.equal(out.cols.pc[1], 0);
  assert.equal(out.problems[0], 'Sin clasificar');
});

test('el centro: la categoría de producto 1 y, si ese centro tiene varias categorías 2, las dos seguidas', () => {
  assert.deepEqual(centreNames([
    ['NL - LELYSTAD PLATFORM', 'PRENDA COLGADA LELYSTAD'], ['NL - LELYSTAD PLATFORM', 'PAQUETERÍA LELYSTAD'],
    ['NL - LELYSTAD PLATFORM', ''],
    ['ES13-ILLESCAS ECOM ZARA', 'ECOM ZARA ES13'], ['ES13-ILLESCAS ECOM ZARA', 'ECOM ZARA ES13'],
    ['USA -EASTON - XPO LOGISTICS', 'ECOM ZARA'], ['USA -EASTON - XPO LOGISTICS', 'ECOM Zara'],
    ['ECOM MARCHAMALO', 'ECOM ZARA'], ['ECOM MARCHAMALO', 'ECOM ZARA SUR'], ['ECOM MARCHAMALO', 'ECOM ZARA SUR'],
    ['ECOM MARCHAMALO', 'ECOM Zara SUR'],
    ['', ''],
  ]), [
    'NL - LELYSTAD PLATFORM PRENDA COLGADA LELYSTAD', 'NL - LELYSTAD PLATFORM PAQUETERÍA LELYSTAD', 'NL - LELYSTAD PLATFORM',
    'ES13-ILLESCAS ECOM ZARA', 'ES13-ILLESCAS ECOM ZARA',
    'USA -EASTON - XPO LOGISTICS', 'USA -EASTON - XPO LOGISTICS',
    'ECOM MARCHAMALO ECOM ZARA', 'ECOM MARCHAMALO ECOM ZARA SUR', 'ECOM MARCHAMALO ECOM ZARA SUR', 'ECOM MARCHAMALO ECOM ZARA SUR',
    '',
  ]);
});

test('el centro en el dataset: sin «AYS » y con la categoría 2 solo donde hace falta', () => {
  const ds = crearInforme({ start: 2026 });
  ds.add(filaDelInforme({ PRODUCTCATEGORIZATIONTIER1: 'AYS MECO - PLATAFORMA LOGISTICA MECO', PRODUCTCATEGORIZATIONTIER2: 'PAQUETERÍA MECO' }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000002', PRODUCTCATEGORIZATIONTIER1: 'AYS MECO - PLATAFORMA LOGISTICA MECO', PRODUCTCATEGORIZATIONTIER2: 'PRENDA COLGADA MECO' }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000003', PRODUCTCATEGORIZATIONTIER1: 'AYS TOLEDO - LEFTIES', PRODUCTCATEGORIZATIONTIER2: 'PAQUETERIA TOLEDO' }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000004' }));
  const out = ds.build({ ...SIN_JIRA, file: 'x', generated: 'g' });
  assert.deepEqual(out.cols.ce.map((n) => out.dict.centre[n]),
    ['MECO - PLATAFORMA LOGISTICA MECO PAQUETERÍA MECO', 'MECO - PLATAFORMA LOGISTICA MECO PRENDA COLGADA MECO', 'TOLEDO - LEFTIES', '']);
});

test('las marcas de escalado de cada incidencia, con sus tickets de Jira guardados', () => {
  const ds = crearInforme({ start: 2026 });
  const cerrada = (id, clave) => filaDelInforme({ INCIDENTNUMBER: `INC00000000000${id}`, VENDORTICKETNUMBER: `TEC: ${clave}`, AUDIT_DETAIL: AUDITORIA_ESCALADA, LASTRESOLUTIONDATE: '2026-03-02 10:00:00' });
  [cerrada(1, 'SGA-1'), cerrada(2, 'SGA-2'), cerrada(3, 'SGA-3'), cerrada(4, 'SGA-4'), cerrada(5, 'SGA-5')].forEach(ds.add);
  const tickets = new Map([
    ['SGA-1', ticket({ status: 'Discarded' })],
    ['SGA-2', ticket()],
    ['SGA-3', ticket({ resolved: '2026-03-03 10:00:00', status: 'Closed', moves: 1, hops: JSON.stringify([['A', 'B']]) })],
    ['SGA-5', ticket({ found: 0 })],
  ]);
  const { cols, dict } = ds.build({ file: 'x', generated: 'y', tickets });
  const tiene = (n, marca) => Boolean(cols.fl[n] & FLAG[marca]);
  assert.deepEqual(['BAD_ESCALATION', 'MISROUTED', 'JIRA_DISCARDED', 'JIRA_OPEN'].map((m) => tiene(0, m)), [true, true, true, false]);
  assert.deepEqual(['JIRA_OPEN', 'BAD_ESCALATION', 'CLOSED_BEFORE_JIRA'].map((m) => tiene(1, m)), [true, false, false]);
  assert.deepEqual(['CLOSED_BEFORE_JIRA', 'JIRA_MOVED', 'MISROUTED', 'JIRA_DISCARDED'].map((m) => tiene(2, m)), [true, true, true, false]);
  assert.equal(dict.vhops[cols.vh[2]], 'A → B');
  assert.deepEqual([cols.the[3], cols.the[4]], [-1, -1], 'sin ticket guardado o que Jira no conoce, no cuenta');
});

test('una incidencia del grupo sin fecha de apertura no entra en el informe', () => {
  const ds = crearInforme({ start: 2026 });
  assert.deepEqual([ds.add(filaDelInforme({ REPORTEDDATE: '' })), ds.add(filaDelInforme({ REPORTEDDATE: 'ayer' }))], [false, false]);
});

test('la primera atención cuenta desde la apertura más ella para lo de después en Pendiente', () => {
  const ds = crearInforme({ start: 2026 });
  ds.add(filaDelInforme({ STATUS: 'PENDING', AUDIT_DETAIL: '2026-03-01 10:30:00.000 - ana - Status: Assigned → In Progress | 2026-03-01 11:00:00.000 - ana - Status: In Progress → Pending | 2026-03-01 11:00:00.000 - ana - Status_Reason:  → Client Action Required', LASTMODIFIEDDATE: '2026-03-01 12:00:00' }));
  const { cols } = ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' });
  assert.deepEqual([cols.fa[0], cols.aPc[0]], [30, 60]);
});

test('nuestra última nota pública es la más reciente, aunque llegue antes en las notas', () => {
  const ds = crearInforme({ start: 2026 });
  ds.add(filaDelInforme({ WORKLOG_DETAIL: '2026-03-01 12:00:00.000 - ANA LOPEZ - Os enviamos la solución | 2026-03-01 11:00:00.000 - ANA LOPEZ - ¿Nos confirmáis el pedido?' }));
  const { cols } = ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' });
  assert.equal(cols.pn[0], (31 + 28) * 1440 + 12 * 60);
});

test('el problema se enseña como más veces se escribe, venga antes o después', () => {
  const ds = crearInforme({ start: 2026 });
  ['Fallo de etiquetas', 'Fallo de etiqueta', 'Fallo de etiqueta', 'Pantalla rota', 'Pantalla rota', 'Pantallas rotas'].forEach((p, n) => ds.add(filaDelInforme({ INCIDENTNUMBER: `INC0000000000${10 + n}`, SUMMARY: `100001 High X - ${p}` })));
  const { dict } = ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' });
  assert.deepEqual(dict.problem.slice(1).sort(), ['fallo de etiqueta', 'pantalla rota']);
});

test('el centro se escribe con la categoría 2 como más veces viene, sea la primera o no', () => {
  assert.deepEqual(centreNames([['C', 'ECOM Zara'], ['C', 'ECOM ZARA'], ['C', 'ECOM ZARA'], ['C', 'PAQ'], ['D', 'Uno'], ['D', 'Uno'], ['D', 'UNO'], ['D', 'Dos']]),
    ['C ECOM ZARA', 'C ECOM ZARA', 'C ECOM ZARA', 'C PAQ', 'D Uno', 'D Uno', 'D Uno', 'D Dos']);
});

test('ITSMECOM tiene muchos equipos: el proyecto lleva el equipo de su ticket; sin equipo, solo el proyecto', () => {
  const ds = crearInforme({ start: 2026 });
  ds.add(filaDelInforme({ VENDORTICKETNUMBER: 'ITS: ITSMECOM-1' }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000002', VENDORTICKETNUMBER: 'ITS: ITSMECOM-2' }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000003', VENDORTICKETNUMBER: 'ITS: ITSMECOM-3' }));
  const tickets = new Map([['ITSMECOM-1', ticket({ team: 'N2 Courier Support' })], ['ITSMECOM-2', ticket({ team: '' })]]);
  const { cols, dict } = ds.build({ file: 'x', generated: 'y', tickets });
  assert.deepEqual(cols.vp.map((p) => dict.vproj[p]), ['ITSMECOM · N2 Courier Support', 'ITSMECOM', 'ITSMECOM']);
});

test('cada paso por turno: los turnos de 8 h empiezan a las 7:00', () => {
  const ds = crearInforme({ start: 2026 });
  ds.add(filaDelInforme({ REPORTEDDATE: '2026-01-01 06:00:00', AUDIT_DETAIL: '2026-01-01 06:30:00.000 - ana - Status: Assigned → Resolved | 2026-01-01 07:30:00.000 - ana - Status: Resolved → Assigned | 2026-01-01 08:00:00.000 - ana - Status: Assigned → Resolved' }));
  assert.deepEqual(ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' }).cols.sR[0], [-1, 0]);
});

test('una resolución usada tres veces no cuenta como repetida', () => {
  const ds = crearInforme({ start: 2026 });
  [1, 2, 3].forEach((n) => ds.add(filaDelInforme({ INCIDENTNUMBER: `INC00000000000${n}`, RESOLUTION: 'Reinicio' })));
  assert.deepEqual(ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' }).cols.rz, [0, 0, 0]);
});

test('a la hora cero del año: entra, y su paso a Resuelta cuenta en el día, en el turno y en los pasos', () => {
  const ds = crearInforme({ start: 2026 });
  assert.equal(ds.add(filaDelInforme({ REPORTEDDATE: '2026-01-01 00:00:00', AUDIT_DETAIL: '2026-01-01 00:00:00.000 - ANA LOPEZ - Status: In Progress → Resolved' })), true);
  const { cols } = ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' });
  assert.deepEqual([cols.eR[0], cols.sR[0], cols.sp[0]], [[0], [-1], [[0, 0, 1]]]);
});

test('el usuario de cada persona sale de lo que resuelve: cinco veces y la mayoría', () => {
  const ds = crearInforme({ start: 2026 });
  [1, 2, 3, 4, 5].forEach((n) => ds.add(filaDelInforme({ INCIDENTNUMBER: `INC00000000000${n}`, AUDIT_DETAIL: '2026-03-01 10:00:00.000 - EMILIANOSAB - Status: Assigned → In Progress | 2026-03-01 11:00:00.000 - EMILIANOSAB - Status: In Progress → Resolved' })));
  const { company, dict } = ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' });
  assert.equal(company[dict.person.indexOf('ANA LOPEZ')], COMPANY.INDRA);
});

test('escalada con su Jira creado a la hora de apertura: su THesc de cero, repartido; sin Jira, sin reparto', () => {
  const ds = crearInforme({ start: 2026 });
  ds.add(filaDelInforme({ VENDORTICKETNUMBER: 'TEC: SGA-1', AUDIT_DETAIL: AUDITORIA_ESCALADA }));
  ds.add(filaDelInforme({ INCIDENTNUMBER: 'INC000000000002', AUDIT_DETAIL: AUDITORIA_ESCALADA }));
  const { cols } = ds.build({ file: 'x', generated: 'y', tickets: new Map([['SGA-1', ticket({ created: '2026-03-01 10:00:00' })]]) });
  assert.deepEqual([cols.the, cols.hQ], [[0, -1], [0, -1]]);
});

test('dos notas públicas nuestras en el mismo minuto: cuenta la última', () => {
  const ds = crearInforme({ start: 2026 });
  ds.add(filaDelInforme({ WORKLOG_DETAIL: '2026-03-01 12:00:00.000 - ANA LOPEZ - Os enviamos la solución | 2026-03-01 12:00:00.000 - ANA LOPEZ - ¿Nos confirmáis el pedido?' }));
  assert.equal(ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' }).cols.pm[0], reasonOf('¿Nos confirmáis el pedido?'));
});

test('a igualdad de veces, el problema se enseña como se escribió primero', () => {
  const ds = crearInforme({ start: 2026 });
  ['Fallo de etiquetas', 'Fallo de etiqueta'].forEach((p, n) => ds.add(filaDelInforme({ INCIDENTNUMBER: `INC0000000000${10 + n}`, SUMMARY: `100001 High X - ${p}` })));
  assert.deepEqual(ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' }).dict.problem.slice(1), ['fallo de etiquetas']);
});

test('a igualdad de veces, la categoría 2 del centro se escribe como vino primero', () => {
  assert.deepEqual(centreNames([['C', 'Uno'], ['C', 'UNO'], ['C', 'Dos']]), ['C Uno', 'C Uno', 'C Dos']);
});

test('atendida a la hora de apertura: lo que espera al cliente después cuenta desde ahí', () => {
  const ds = crearInforme({ start: 2026 });
  ds.add(filaDelInforme({ STATUS: 'PENDING', LASTMODIFIEDDATE: '2026-03-01 12:00:00', AUDIT_DETAIL: '2026-03-01 10:00:00.000 - ana - Status: Assigned → In Progress | 2026-03-01 11:00:00.000 - ana - Status: In Progress → Pending | 2026-03-01 11:00:00.000 - ana - Status_Reason:  → Client Action Required' }));
  const { cols } = ds.build({ ...SIN_JIRA, file: 'x', generated: 'y' });
  assert.deepEqual([cols.fa[0], cols.aPc[0]], [0, 60]);
});
