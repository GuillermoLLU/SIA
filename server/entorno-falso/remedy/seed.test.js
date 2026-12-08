import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeed, seedOf, COLUMNS, CONSOLE_COLUMNS } from './seed.js';
import { DEMO_ROWS } from './demo.js';
import { createRemedy, INCIDENT, WORKLOG, AUDIT, STATUSES } from './remedy.js';

const READ = { login: 'lectura', access: 'read' };
const row = (r) => ({ ...Object.fromEntries(COLUMNS.map((c) => [c, ''])), ASSIGNEDGROUP: 'AYS SOPORTE', ...r });
const local = (s) => new Date(s).toISOString();

test('TC-04: desde una foto (filas del CSV) tiene las mismas incidencias con los mismos datos', () => {
  const data = seedOf([
    row({
      INCIDENTNUMBER: 'INC1', SUMMARY: '900101 Alta No imprime', NOTES: 'Detalle', TAGS: 'SISUINC;PRIO=1', PRIORITY: 'HIGH', STATUS: 'IN_PROGRESS',
      ASSIGNEE: 'Ana', REPORTEDDATE: '2026-12-01 08:10:00.000', LASTMODIFIEDDATE: '2026-12-01 09:00:00', CATEGORIZATIONTIER1: 'AYS SGA',
      CATEGORIZATIONTIER2: 'Almacén', VENDORTICKETNUMBER: 'SISUPAC-1', CHILDREQUEST: 'INC0',
      AUDIT_DETAIL: '2026-12-01 09:00:00.000 - ana - Status: Assigned → In Progress',
      WORKLOG_DETAIL: '2026-12-01 08:55:00.000 - ana - [ANALISIS] Mirado | 2026-12-01 08:50:00.000 - ana - [SITUACION INICIAL] No imprime',
    }),
    row({ INCIDENTNUMBER: 'INC2', SUMMARY: 'otro', PRIORITY: 'LOW', STATUS: 'PENDING', STATUSREASON: 'Client Hold', REPORTEDDATE: '2026-12-02 10:00:00' }),
    row({ INCIDENTNUMBER: 'INC3', STATUS: 'ASSIGNED', ASSIGNEDGROUP: 'OTRO GRUPO' }),
  ]);
  const remedy = createRemedy(data);
  assert.deepEqual(remedy.search(READ, INCIDENT).map((i) => i['Incident Number']), ['INC1', 'INC2']);
  const [inc] = remedy.search(READ, INCIDENT, { q: `'Incident Number' = "INC1"` });
  assert.deepEqual(inc, {
    'Request ID': '000000000000001', 'Incident Number': 'INC1', Description: '900101 Alta No imprime', 'Detailed Decription': 'Detalle',
    TAGS: 'SISUINC;PRIO=1', Priority: 'High', Status: 'In Progress', Status_Reason: null, Assignee: 'Ana', 'Assigned Group': 'AYS SOPORTE',
    'Reported Date': local('2026-12-01T08:10:00'), 'Last Modified Date': local('2026-12-01T09:00:00'), 'Last Resolved Date': null,
    'Product Categorization Tier 1': 'AYS SGA', 'Product Categorization Tier 2': 'Almacén', 'Product Categorization Tier 3': null, Resolution: null,
    'Vendor Ticket Number': 'SISUPAC-1', 'Child Request': 'INC0',
  });
  assert.deepEqual(remedy.search(READ, WORKLOG, { q: `'Incident Number' = "INC1"`, sort: 'Submit Date.asc', fields: ['Detailed Description', 'Work Log Submitter', 'View Access'] }), [
    { 'Detailed Description': '[SITUACION INICIAL] No imprime', 'Work Log Submitter': 'ana', 'View Access': 'Internal' },
    { 'Detailed Description': '[ANALISIS] Mirado', 'Work Log Submitter': 'ana', 'View Access': 'Internal' },
  ]);
  assert.deepEqual(remedy.search(READ, AUDIT, { fields: ['Incident Number', 'Fields Changed', 'Log', 'User', 'Create Date'] }), [
    { 'Incident Number': 'INC1', 'Fields Changed': 'Status', Log: 'Status: Assigned → In Progress', User: 'ana', 'Create Date': local('2026-12-01T09:00:00') },
  ]);
  assert.equal(remedy.search(READ, INCIDENT, { q: `'Incident Number' = "INC2"` })[0].Status_Reason, 'Client Hold');
});

test('un CSV que no es el de la consulta, o sin incidencias del grupo, no vale', () => {
  assert.throws(() => seedOf([{ INCIDENTNUMBER: 'INC1' }]), /le falta SUMMARY.*ni el «Incident details»/);
  assert.throws(() => seedOf([row({ INCIDENTNUMBER: 'INC1', ASSIGNEDGROUP: 'OTRO' })]), /no tiene incidencias del grupo AYS SOPORTE/);
  const seed = createSeed({ group: 'OTRO' });
  seed.add(row({ INCIDENTNUMBER: 'INC1', ASSIGNEDGROUP: 'OTRO' }));
  assert.equal(seed.build().incidents.length, 1);
});

test('las de prueba se cargan como un CSV y cubren cada estado del flujo', () => {
  const data = seedOf(DEMO_ROWS);
  assert.deepEqual(data.incidents.map((i) => i.Status), ['Assigned', 'Assigned', 'In Progress', 'Pending', 'Resolved']);
  assert.ok(data.incidents.every((i) => STATUSES.includes(i.Status) && i['Reported Date']));
  assert.ok(data.worklogs.length > 0 && data.audit.length > 0);
});

test('desde el «Incident details» de la consola: los valores de Helix, las fechas americanas y sin datos de contacto', () => {
  const consoleRow = (r) => ({ ...Object.fromEntries(CONSOLE_COLUMNS.map((c) => [c, ''])), AssignedGroup: 'AYS SOPORTE', RequesterEmail: 'alguien@x.com', StoreSitePhone: '600000000', ...r });
  const data = seedOf([
    consoleRow({
      IncidentID: 'INC1', Description: '900101 No imprime', Notes: 'Detalle', Priority: 'High', Urgency: '2-High', Status: 'Pending',
      StatusReason: 'Third Party Vendor Action Reqd', Assignee: 'Ana', IncidentType: 'User Service Restoration', ReportedDate: '11/29/2026, 10:54:38 AM',
      LastModifiedDate: '12/04/2026, 08:46:15 PM', ProductCategorizationTier1: 'AYS CENTRO', ProductName: 'SGA', VendorTicketNumber: 'SISUPAC-1',
    }),
    consoleRow({ IncidentID: 'INC2', Status: 'In Progress', AssignedGroup: 'OTRO' }),
  ]);
  assert.equal(data.incidents.length, 1);
  const [inc] = data.incidents;
  assert.equal(inc.Status, 'Pending');
  assert.equal(inc.Status_Reason, 'Third Party Vendor Action Reqd');
  assert.equal(inc['Reported Date'], local('2026-11-29T10:54:38'));
  assert.equal(inc['Last Modified Date'], local('2026-12-04T20:46:15'));
  assert.equal(inc['Target Date'], null);
  assert.equal(inc['Product Categorization Tier 1'], 'AYS CENTRO');
  assert.equal(inc['Service Type'], 'User Service Restoration');
  assert.ok(!JSON.stringify(data).includes('alguien@x.com') && !JSON.stringify(data).includes('600000000'));
  assert.deepEqual([data.worklogs, data.audit], [[], []]);
  assert.equal(seedOf([consoleRow({ IncidentID: 'INC3', Status: 'In Progress', ReportedDate: '1/2/2026, 12:05:00 AM' })]).incidents[0]['Reported Date'], local('2026-01-02T00:05:00'));
});

test('al cargar, los catálogos salen de las categorizaciones que traen', () => {
  const data = seedOf(DEMO_ROWS);
  assert.deepEqual(data.productCatalog.map((e) => e['Product Categorization Tier 3']), ['Expediciones']);
  assert.equal(data.operationalCatalog.length, 29, 'las categorías de Remedy, aunque no las use ninguna');
});

test('desde la exportación de Power BI: la categorización de producto y la operacional por separado, el tipo, las etiquetas y su historial', async () => {
  const { POWERBI_COLUMNS } = await import('./seed.js');
  const row = Object.fromEntries(POWERBI_COLUMNS.map((c) => [c, '']));
  Object.assign(row, {
    INCIDENTNUMBER: 'INC000000000901', SUMMARY: '100497 Alta No empaqueta', NOTES: 'Lo del centro', TAGS: 'SIGLO_TIP_SOL=1; SISUINC', PRIORITY: 'HIGH',
    STATUS: 'IN_PROGRESS', ASSIGNEE: 'Ana', ASSIGNEDGROUP: 'AYS SOPORTE', REPORTEDDATE: '2026-12-01 09:00:00.000', LASTMODIFIEDDATE: '2026-12-02 10:00:00.000',
    CATEGORIZATIONTIER1: 'ECOM ZARA', CATEGORIZATIONTIER2: 'PACKING', CATEGORIZATIONTIER3: 'BUG DEL SISTEMA',
    PRODUCTCATEGORIZATIONTIER1: 'AYS PL', PRODUCTCATEGORIZATIONTIER2: 'ECOM ZARA', PRODUCTCATEGORIZATIONTIER3: 'PACKING', PRODUCTNAME: 'QA9-GESTIÓN',
    SERVICETYPE: 'USER_SERVICE_RESTORATION', VENDORTICKETNUMBER: 'SISUPAC-1',
    AUDIT_DETAIL: '2026-12-01 09:05:00.000 - robot.siglo - Status: Assigned → In Progress',
  });
  const data = seedOf([row, { ...row, INCIDENTNUMBER: 'INC000000000902', ASSIGNEDGROUP: 'OTRO' }]);
  assert.equal(data.incidents.length, 1, 'solo las del grupo');
  const i = data.incidents[0];
  assert.deepEqual([i.TAGS, i.Status, i['Service Type'], i['Product Categorization Tier 1'], i['Product Name'], i['Categorization Tier 3']],
    ['SIGLO_TIP_SOL=1; SISUINC', 'In Progress', 'User Service Restoration', 'AYS PL', 'QA9-GESTIÓN', 'BUG DEL SISTEMA']);
  assert.deepEqual(data.audit.map((a) => [a['Fields Changed'], a.Log]), [['Status', 'Status: Assigned → In Progress']]);
  assert.equal(data.worklogs.length, 0, 'sin notas de trabajo');
  assert.deepEqual(data.productCatalog.map((e) => e['Product Name']), ['QA9-GESTIÓN']);
});
