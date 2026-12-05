import test from 'node:test';
import assert from 'node:assert/strict';
import { createRemedy, emptyData, nextId, INCIDENT, WORKLOG, AUDIT } from './remedy.js';

const WRITE = { login: 'escritura', access: 'write' };
const READ = { login: 'lectura', access: 'read' };
const NONE = { login: 'sin-permiso', access: 'none' };
const NOW = () => new Date('2026-12-05T10:00:00Z');

const setup = () => {
  const data = emptyData();
  data.incidents.push({
    'Request ID': nextId(data, INCIDENT), 'Incident Number': 'INC1', Description: '900101 No imprime', Status: 'In Progress',
    Status_Reason: null, Assignee: 'Ana', 'Assigned Group': 'AYS SOPORTE', 'Vendor Ticket Number': null, Resolution: null,
  });
  data.incidents.push({ 'Request ID': nextId(data, INCIDENT), 'Incident Number': 'INC2', Status: 'Assigned', 'Assigned Group': 'AYS SOPORTE' });
  data.worklogs.push({ 'Work Log ID': nextId(data, WORKLOG), 'Incident Number': 'INC1', 'Detailed Description': '[ANALISIS] Mirado', 'View Access': 'Internal' });
  data.audit.push({ 'Request ID': nextId(data, AUDIT), 'Incident Number': 'INC1', Log: 'Status: Assigned → In Progress' });
  return { data, remedy: createRemedy(data, { now: NOW }) };
};
const rejected = (kind, appended) => (e) => e.kind === kind && (appended === undefined || e.messages[0].messageAppendedText === appended);

test('ids de 15 caracteres, con el prefijo de cada formulario', () => {
  const data = emptyData();
  assert.equal(nextId(data, INCIDENT), '000000000000001');
  assert.equal(nextId(data, WORKLOG), 'WLG000000000002');
  assert.equal(nextId(data, AUDIT), 'AUD000000000003');
});

test('TC-01: con lectura, busca una incidencia por su número y ve sus datos, su historial y sus notas', () => {
  const { remedy } = setup();
  const [found] = remedy.search(READ, INCIDENT, { q: `'Incident Number' = "INC1"` });
  assert.equal(found.Description, '900101 No imprime');
  assert.deepEqual(remedy.get(READ, INCIDENT, found['Request ID'], ['Status', 'Assignee']), { Status: 'In Progress', Assignee: 'Ana' });
  assert.deepEqual(remedy.search(READ, AUDIT, { q: `'Incident Number' = "INC1"` }).map((a) => a.Log), ['Status: Assigned → In Progress']);
  assert.deepEqual(remedy.search(READ, WORKLOG, { q: `'Incident Number' = "INC1"` }).map((n) => n['Detailed Description']), ['[ANALISIS] Mirado']);
});

test('buscar: solo los campos pedidos, ordenado y paginado', () => {
  const { remedy } = setup();
  const q = `'Assigned Group' = "AYS SOPORTE"`;
  assert.deepEqual(remedy.search(READ, INCIDENT, { q, fields: ['Incident Number'], sort: 'Incident Number.desc' }), [{ 'Incident Number': 'INC2' }, { 'Incident Number': 'INC1' }]);
  assert.deepEqual(remedy.search(READ, INCIDENT, { q, fields: ['Incident Number'], offset: 1, limit: 1 }), [{ 'Incident Number': 'INC2' }]);
  assert.equal(remedy.search(READ, INCIDENT).length, 2);
});

test('una entrada o un formulario que no existen se rechazan como en Remedy', () => {
  const { remedy } = setup();
  assert.throws(() => remedy.get(READ, INCIDENT, '999'), (e) => e.status === 404 && e.messages[0].messageNumber === 302);
  assert.throws(() => remedy.search(READ, 'HPD:Otro'), (e) => e.status === 404 && e.messages[0].messageNumber === 303);
});

test('TC-02: pasar a Pendiente por un proveedor externo con su ticket deja el cambio en el historial, con quién y cuándo', () => {
  const { data, remedy } = setup();
  remedy.update(WRITE, INCIDENT, '000000000000001', { Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd' });
  remedy.update(WRITE, INCIDENT, '000000000000001', { 'Vendor Ticket Number': 'ITD: SISUPAC-1234' });
  const inc = remedy.get(READ, INCIDENT, '000000000000001');
  assert.equal(inc.Status, 'Pending');
  assert.equal(inc.Status_Reason, 'Third Party Vendor Action Reqd');
  assert.equal(inc['Vendor Ticket Number'], 'ITD: SISUPAC-1234');
  assert.equal(inc['Last Modified By'], 'escritura');
  assert.equal(inc['Last Modified Date'], '2026-12-05T10:00:00.000Z');
  assert.deepEqual(data.audit.slice(1).map(({ Log, User, 'Create Date': at }) => [Log, User, at]), [
    ['Status: In Progress → Pending', 'escritura', '2026-12-05T10:00:00.000Z'],
    ['Status_Reason:  → Third Party Vendor Action Reqd', 'escritura', '2026-12-05T10:00:00.000Z'],
    ['Vendor Ticket Number:  → ITD: SISUPAC-1234', 'escritura', '2026-12-05T10:00:00.000Z'],
  ]);
});

test('cambiar el asignado; un cambio sin diferencias no deja historial', () => {
  const { data, remedy } = setup();
  remedy.update(WRITE, INCIDENT, '000000000000001', { Assignee: 'Bea' });
  remedy.update(WRITE, INCIDENT, '000000000000001', { Assignee: 'Bea' });
  assert.equal(remedy.get(READ, INCIDENT, '000000000000001').Assignee, 'Bea');
  assert.deepEqual(data.audit.slice(1).map((a) => a.Log), ['Assignee: Ana → Bea']);
});

test('resolver pide la resolución y marca la fecha; cambiar de estado sin motivo deja el motivo vacío', () => {
  const { remedy } = setup();
  const id = '000000000000001';
  remedy.update(WRITE, INCIDENT, id, { Status: 'Pending', Status_Reason: 'Client Hold' });
  assert.throws(() => remedy.update(WRITE, INCIDENT, id, { Status: 'Resolved' }), rejected('REQUIRED', 'Resolution'));
  remedy.update(WRITE, INCIDENT, id, { Status: 'Resolved', Resolution: 'Reiniciada la impresora' });
  const inc = remedy.get(READ, INCIDENT, id);
  assert.equal(inc.Status_Reason, null);
  assert.equal(inc['Last Resolved Date'], '2026-12-05T10:00:00.000Z');
});

test('lo que Remedy no admite se rechaza y la incidencia no cambia', () => {
  const { remedy } = setup();
  const id = '000000000000001';
  const before = remedy.get(READ, INCIDENT, id);
  assert.throws(() => remedy.update(WRITE, INCIDENT, id, { Status: 'Pendiente' }), rejected('BAD_VALUE', 'Status'));
  assert.throws(() => remedy.update(WRITE, INCIDENT, id, { Status: 'Pending' }), rejected('REQUIRED', 'Status_Reason'));
  assert.throws(() => remedy.update(WRITE, INCIDENT, id, { Status: 'Pending', Status_Reason: 'Porque sí' }), rejected('BAD_VALUE', 'Status_Reason'));
  assert.throws(() => remedy.update(WRITE, INCIDENT, id, { 'Vendor Ticket Number': 'X'.repeat(51) }), rejected('BAD_VALUE', 'Vendor Ticket Number'));
  assert.throws(() => remedy.update(WRITE, INCIDENT, id, { Description: 'otro' }), rejected('NO_WRITE', 'Description'));
  assert.throws(() => remedy.update(WRITE, WORKLOG, 'WLG000000000003', { 'View Access': 'Public' }), rejected('NO_WRITE', WORKLOG));
  assert.deepEqual(remedy.get(READ, INCIDENT, id), before);
});

test('TC-03: notas internas y públicas, cada una con su visibilidad, su autor y su hora', () => {
  const { remedy } = setup();
  const a = remedy.create(WRITE, WORKLOG, { 'Incident Number': 'INC1', 'Detailed Description': '[ANALISIS] Interna' });
  const b = remedy.create(WRITE, WORKLOG, { 'Incident Number': 'INC1', 'Detailed Description': 'Al centro', 'View Access': 'Public' });
  const notes = remedy.search(READ, WORKLOG, { q: `'Incident Number' = "INC1"`, fields: ['Work Log ID', 'View Access', 'Work Log Submitter', 'Submit Date'] });
  assert.deepEqual(notes.slice(1), [
    { 'Work Log ID': a, 'View Access': 'Internal', 'Work Log Submitter': 'escritura', 'Submit Date': '2026-12-05T10:00:00.000Z' },
    { 'Work Log ID': b, 'View Access': 'Public', 'Work Log Submitter': 'escritura', 'Submit Date': '2026-12-05T10:00:00.000Z' },
  ]);
});

test('una nota sin texto, de una incidencia que no existe, con otra visibilidad o con otros campos se rechaza', () => {
  const { remedy } = setup();
  assert.throws(() => remedy.create(WRITE, WORKLOG, { 'Incident Number': 'INC1', 'Detailed Description': ' ' }), rejected('REQUIRED', 'Detailed Description'));
  assert.throws(() => remedy.create(WRITE, WORKLOG, { 'Detailed Description': 'x' }), rejected('REQUIRED', 'Incident Number'));
  assert.throws(() => remedy.create(WRITE, WORKLOG, { 'Incident Number': 'INC9', 'Detailed Description': 'x' }), rejected('BAD_VALUE', 'Incident Number'));
  assert.throws(() => remedy.create(WRITE, WORKLOG, { 'Incident Number': 'INC1', 'Detailed Description': 'x', 'View Access': 'Private' }), rejected('BAD_VALUE', 'View Access'));
  assert.throws(() => remedy.create(WRITE, WORKLOG, { 'Incident Number': 'INC1', 'Detailed Description': 'x', 'Work Log Submitter': 'otro' }), rejected('NO_WRITE', 'Work Log Submitter'));
  assert.throws(() => remedy.create(WRITE, INCIDENT, { Description: 'nueva' }), rejected('NO_WRITE', INCIDENT));
});

test('TC-05: con solo lectura, cambiar el estado o añadir una nota se rechaza como en Remedy y nada cambia', () => {
  const { data, remedy } = setup();
  const before = structuredClone(data);
  const noWrite = (e) => e.status === 403 && e.messages[0].messageNumber === 353;
  assert.throws(() => remedy.update(READ, INCIDENT, '000000000000001', { Status: 'Pending', Status_Reason: 'Client Hold' }), noWrite);
  assert.throws(() => remedy.create(READ, WORKLOG, { 'Incident Number': 'INC1', 'Detailed Description': 'x' }), noWrite);
  assert.deepEqual(data, before);
});

test('TC-06: sin permisos, buscar o leer se rechaza como en Remedy y no se ve nada', () => {
  const { remedy } = setup();
  for (const read of [() => remedy.search(NONE, INCIDENT), () => remedy.get(NONE, INCIDENT, '000000000000001'), () => remedy.search(NONE, WORKLOG)]) {
    assert.throws(read, (e) => e.status === 403 && e.kind === 'NO_READ' && e.messages[0].messageNumber === 353);
  }
  assert.throws(() => remedy.update(NONE, INCIDENT, '000000000000001', { Assignee: 'x' }), rejected('NO_READ'));
});

test('pasar a En curso pide un asignado, como en Helix', () => {
  const { remedy } = setup();
  const free = '000000000000002';
  assert.throws(() => remedy.update(WRITE, INCIDENT, free, { Status: 'In Progress' }), rejected('REQUIRED', 'Assignee'));
  remedy.update(WRITE, INCIDENT, free, { Status: 'In Progress', Assignee: 'Ana López' });
  assert.deepEqual(remedy.get(READ, INCIDENT, free, ['Status', 'Assignee']), { Status: 'In Progress', Assignee: 'Ana López' });
});
