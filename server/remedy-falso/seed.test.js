import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeed, seedOf, COLUMNS } from './seed.js';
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
    Tags: 'SISUINC;PRIO=1', Priority: 'High', Status: 'In Progress', Status_Reason: null, Assignee: 'Ana', 'Assigned Group': 'AYS SOPORTE',
    'Reported Date': local('2026-12-01T08:10:00'), 'Last Modified Date': local('2026-12-01T09:00:00'), 'Last Resolved Date': null,
    'Categorization Tier 1': 'AYS SGA', 'Categorization Tier 2': 'Almacén', 'Categorization Tier 3': null, Resolution: null,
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
  assert.throws(() => seedOf([{ INCIDENTNUMBER: 'INC1' }]), /le falta SUMMARY/);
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
