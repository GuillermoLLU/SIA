import test from 'node:test';
import assert from 'node:assert/strict';
import { createRemedy, emptyData, nextId, reasonLabel, withReasonLabels, INCIDENT, WORKLOG, AUDIT, PRODUCT_CATALOG, OPERATIONAL_CATALOG, ASSOCIATION, SUMMARY_MAX } from './remedy.js';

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
  assert.throws(() => remedy.update(WRITE, INCIDENT, id, { Priority: 'Critical' }), rejected('NO_WRITE', 'Priority'));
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

// Categorización: dos incidencias con su categorización, de las que sale el catálogo
const categorized = () => {
  const data = emptyData();
  const add = (number, product, operational) => data.incidents.push({
    'Request ID': nextId(data, INCIDENT), 'Incident Number': number, Description: '100297 Alta ECOM CADENAS BR 287', Status: 'Assigned',
    'Product Categorization Tier 1': product[0], 'Product Categorization Tier 2': product[1], 'Product Categorization Tier 3': product[2], 'Product Name': product[3],
    'Categorization Tier 1': null, 'Categorization Tier 2': null, 'Categorization Tier 3': operational,
  });
  add('INC1', ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'], 'BUG DEL SISTEMA');
  add('INC2', ['AYS PL', 'ECOM ZARA', null, null], null);
  add('INC3', ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'], 'DATOS MAESTROS');
  return { data, remedy: createRemedy(data, { now: NOW }) };
};

test('los catálogos: las combinaciones que hay, sin repetir ni vacías, y se leen como un formulario', () => {
  const { remedy } = categorized();
  const product = remedy.search(READ, PRODUCT_CATALOG, { fields: ['Product Categorization Tier 1', 'Product Categorization Tier 3', 'Product Name'] });
  assert.deepEqual(product, [
    { 'Product Categorization Tier 1': 'AYS BR', 'Product Categorization Tier 3': 'PACKING', 'Product Name': '453-GESTIÓN' },
    { 'Product Categorization Tier 1': 'AYS PL', 'Product Categorization Tier 3': null, 'Product Name': null },
  ]);
  const operational = remedy.search(READ, OPERATIONAL_CATALOG, { fields: ['Categorization Tier 3'] }).map((e) => e['Categorization Tier 3']);
  assert.deepEqual(operational.slice(0, 2), ['BUG DEL SISTEMA', 'DATOS MAESTROS'], 'primero las de las incidencias');
  assert.equal(operational.length, 29, 'y todas las de Remedy, sin repetir');
  assert.ok(operational.includes('TAREA PROGRAMADA'));
  assert.throws(() => remedy.search(NONE, PRODUCT_CATALOG), rejected('NO_READ'));
});

test('cambiar la categorización: una combinación del catálogo, sí; una que no está, se rechaza y no cambia', () => {
  const { remedy } = categorized();
  const id = '000000000000002';
  remedy.update(WRITE, INCIDENT, id, { 'Product Categorization Tier 1': 'AYS BR', 'Product Categorization Tier 2': 'ECOM CADENAS', 'Product Categorization Tier 3': 'PACKING', 'Product Name': '453-GESTIÓN', 'Categorization Tier 3': 'DATOS MAESTROS' });
  assert.equal(remedy.get(READ, INCIDENT, id)['Product Name'], '453-GESTIÓN');
  assert.throws(() => remedy.update(WRITE, INCIDENT, id, { 'Product Categorization Tier 1': 'AYS PL' }), rejected('BAD_VALUE', 'Product Categorization'));
  assert.throws(() => remedy.update(WRITE, INCIDENT, id, { 'Categorization Tier 3': 'INVENTADA' }), rejected('BAD_VALUE', 'Operational Categorization'));
  assert.equal(remedy.get(READ, INCIDENT, id)['Product Categorization Tier 1'], 'AYS BR');
  // simulación: el nombre de producto GESTION (el de SIA al escalar a N3) vale con cualquier producto del catálogo
  remedy.update(WRITE, INCIDENT, id, { 'Product Name': 'GESTION', 'Categorization Tier 3': 'DATOS MAESTROS' });
  assert.equal(remedy.get(READ, INCIDENT, id)['Product Name'], 'GESTION');
  assert.throws(() => remedy.update(WRITE, INCIDENT, id, { 'Product Categorization Tier 3': 'INVENTADO', 'Product Name': 'GESTION' }), rejected('BAD_VALUE', 'Product Categorization'), 'el producto, del catálogo');
});

test('cambiar el resumen: no vacío y como mucho el largo de Helix', () => {
  const { remedy } = categorized();
  const id = '000000000000001';
  remedy.update(WRITE, INCIDENT, id, { Description: '100297 Alta ECOM CADENAS BR 287 - Fallo botón escáner PDA' });
  assert.equal(remedy.get(READ, INCIDENT, id).Description, '100297 Alta ECOM CADENAS BR 287 - Fallo botón escáner PDA');
  assert.throws(() => remedy.update(WRITE, INCIDENT, id, { Description: ' ' }), rejected('REQUIRED', 'Description'));
  assert.throws(() => remedy.update(WRITE, INCIDENT, id, { Description: 'x'.repeat(SUMMARY_MAX + 1) }), rejected('BAD_VALUE', 'Description'));
});

test('los datos de antes de los catálogos los montan al abrirse', () => {
  const data = emptyData();
  data.incidents.push({ 'Request ID': nextId(data, INCIDENT), 'Incident Number': 'INC1', 'Product Categorization Tier 1': 'AYS BR', 'Categorization Tier 3': 'TEC' });
  createRemedy(data);
  assert.deepEqual([data.productCatalog.length, data.operationalCatalog.length], [1, 29]);
  createRemedy(data);
  assert.equal(data.operationalCatalog.length, 29, 'al volver a abrirse, no se repiten');
});

// Recurrencia: INC1 (padre), INC2 y una tercera
const three = () => {
  const data = emptyData();
  for (const n of ['INC1', 'INC2', 'INC3']) data.incidents.push({ 'Request ID': nextId(data, INCIDENT), 'Incident Number': n, Status: 'Assigned' });
  return { data, remedy: createRemedy(data, { now: NOW }) };
};
const link = (child, parent) => ({ 'Request ID01': child, 'Request ID02': parent, 'Association Type01': 'Duplicate of' });

test('relacionar: la hija apunta a su padre, se lee como un formulario y queda en el historial de la hija', () => {
  const { remedy, data } = three();
  const id = remedy.create(WRITE, ASSOCIATION, link('INC2', 'INC1'));
  assert.match(id, /^ASC\d{12}$/);
  assert.deepEqual(remedy.search(READ, ASSOCIATION, { q: `'Request ID02' = "INC1"`, fields: ['Request ID01', 'Association Type01', 'Submitter'] }),
    [{ 'Request ID01': 'INC2', 'Association Type01': 'Duplicate of', Submitter: 'escritura' }]);
  assert.deepEqual(data.audit.map((a) => [a['Incident Number'], a.Log, a.User]), [['INC2', 'Duplicate of:  → INC1', 'escritura']]);
});

test('relacionar: una hija tiene una sola padre, no se relaciona consigo misma y la padre no es hija de otra', () => {
  const { remedy } = three();
  remedy.create(WRITE, ASSOCIATION, link('INC2', 'INC1'));
  assert.throws(() => remedy.create(WRITE, ASSOCIATION, link('INC2', 'INC3')), rejected('BAD_VALUE', 'Request ID01'), 'ya tiene padre');
  assert.throws(() => remedy.create(WRITE, ASSOCIATION, link('INC3', 'INC2')), rejected('BAD_VALUE', 'Request ID02'), 'su padre es hija');
  assert.throws(() => remedy.create(WRITE, ASSOCIATION, link('INC1', 'INC3')), rejected('BAD_VALUE', 'Request ID01'), 'ya es padre de otras');
  assert.throws(() => remedy.create(WRITE, ASSOCIATION, link('INC3', 'INC3')), rejected('BAD_VALUE', 'Request ID01'));
  assert.throws(() => remedy.create(WRITE, ASSOCIATION, link('INC3', 'INC9')), rejected('BAD_VALUE', 'Request ID02'));
  assert.throws(() => remedy.create(WRITE, ASSOCIATION, { 'Request ID01': 'INC3' }), rejected('REQUIRED', 'Request ID02'));
  assert.throws(() => remedy.create(WRITE, ASSOCIATION, { ...link('INC3', 'INC1'), 'Association Type01': 'Related to' }), rejected('BAD_VALUE', 'Association Type01'));
  assert.throws(() => remedy.create(READ, ASSOCIATION, link('INC3', 'INC1')), rejected('NO_WRITE'));
  assert.equal(remedy.search(READ, ASSOCIATION).length, 1);
});

test('los motivos de las exportaciones (como código), como los guarda Remedy; los que no se conocen, tal cual', () => {
  assert.deepEqual([reasonLabel('THIRD_PARTY_VENDOR_ACTION_REQD'), reasonLabel('CUSTOMER_FOLLOW_UP_REQUIRED'), reasonLabel('NO_FURTHER_ACTION_REQUIRED'), reasonLabel('Client Hold'), reasonLabel('RARO_X'), reasonLabel(null)],
    ['Third Party Vendor Action Reqd', 'Customer Follow-Up Required', 'No Further Action Required', 'Client Hold', 'RARO_X', null]);
  const data = { incidents: [{ Status_Reason: 'THIRD_PARTY_VENDOR_ACTION_REQD' }, { Status_Reason: 'Client Hold' }, { Status_Reason: null }] };
  assert.deepEqual([withReasonLabels(data), data.incidents.map((i) => i.Status_Reason)], [1, ['Third Party Vendor Action Reqd', 'Client Hold', null]]);
});

test('una pendiente cargada de una exportación se puede poner a nombre de otro: su motivo ya es el de Remedy', () => {
  const data = emptyData();
  data.incidents.push({ 'Request ID': '000000000000009', 'Incident Number': 'INC9', Status: 'Pending', Status_Reason: reasonLabel('THIRD_PARTY_VENDOR_ACTION_REQD'), Assignee: 'Ana', 'Assigned Group': 'AYS SOPORTE' });
  const remedy = createRemedy(data, { now: () => new Date('2026-12-05T10:00:00Z') });
  remedy.update({ login: 'escritura', access: 'write' }, INCIDENT, '000000000000009', { Assignee: 'Luis' });
  assert.deepEqual([data.incidents[0].Assignee, data.incidents[0].Status_Reason], ['Luis', 'Third Party Vendor Action Reqd']);
});
