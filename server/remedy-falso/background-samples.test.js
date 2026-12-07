import test from 'node:test';
import assert from 'node:assert/strict';
import { addBackgroundSamples, sourcesOf } from './background-samples.js';
import { createRemedy, emptyData, nextId, INCIDENT, ASSOCIATION, WORKLOG } from './remedy.js';

const NOW = new Date('2026-12-07T12:00:00Z');
const open = (data, number, center, module, o = {}) => data.incidents.push({
  'Request ID': nextId(data, INCIDENT), 'Incident Number': number, Description: `${center} Alta ECOM - Falla ${module}`, 'Detailed Decription': `No va ${module}`,
  Priority: 'High', Status: 'Assigned', 'Assigned Group': 'AYS SOPORTE', 'Product Categorization Tier 1': `AYS ${center}`, 'Product Categorization Tier 3': module, ...o,
});
const sample = () => {
  const data = emptyData();
  open(data, 'INC3', '100297', 'EPAC');
  open(data, 'INC1', '100297', 'EPAC');                     // el mismo centro y módulo que INC3: una sola fuente
  open(data, 'INC2', '100297', 'ORDERS');
  open(data, 'INC4', '100999', 'EPAC', { Status: 'Resolved' });   // resuelta: no es fuente
  return data;
};

test('las fuentes: abiertas, una por centro y módulo, por orden de número', () => {
  assert.deepEqual(sourcesOf(sample()).map((i) => i['Incident Number']), ['INC1', 'INC2']);
});

test('los antecedentes de ejemplo: resueltos o cerrados, con el centro, la categorización y el resumen de su abierta', () => {
  const data = sample();
  const added = addBackgroundSamples(data, { now: NOW });
  assert.deepEqual(added, [{ number: 'INC900000000001', source: 'INC1' }, { number: 'INC900000000002', source: 'INC2' }]);
  const [a, b] = added.map(({ number }) => data.incidents.find((i) => i['Incident Number'] === number));
  assert.deepEqual([a.Status, a.Description, a['Product Categorization Tier 3'], a.Priority, a['Assigned Group']], ['Resolved', '100297 Alta ECOM - Falla EPAC', 'EPAC', 'High', 'AYS SOPORTE']);
  assert.equal(a['Last Resolved Date'], '2026-12-06T12:00:00.000Z', 'hace un día');
  assert.ok(a['Reported Date'] < a['Last Resolved Date'] && a.Resolution);
  assert.equal(b['Last Resolved Date'], '2026-12-04T12:00:00.000Z');
  assert.deepEqual(data.worklogs.map((w) => w['Detailed Description'].slice(0, 12)), ['[RESOLUCION]', '[RESOLUCION]']);
});

test('un grupo con antecedentes: la abierta de la que sale la primera queda como su hija', () => {
  const data = sample();
  addBackgroundSamples(data, { now: NOW });
  assert.deepEqual(data.associations.map((x) => [x['Request ID01'], x['Request ID02'], x['Association Type01']]), [['INC1', 'INC900000000001', 'Duplicate of']]);
  const remedy = createRemedy(data);
  assert.equal(remedy.search({ access: 'read' }, ASSOCIATION).length, 1, 'se lee como cualquier relación');
  assert.equal(remedy.search({ access: 'read' }, WORKLOG, { q: `'Incident Number' = "INC900000000002"` }).length, 1);
});

test('las de hace más de un mes, cerradas; se añaden una sola vez; sin abiertas, ninguna', () => {
  const data = emptyData();
  for (let k = 0; k < 15; k++) open(data, `INC${100 + k}`, String(100000 + k), 'EPAC');
  const added = addBackgroundSamples(data, { now: NOW });
  assert.equal(added.length, 12, 'tantas como fechas');
  const statuses = added.map(({ number }) => data.incidents.find((i) => i['Incident Number'] === number).Status);
  assert.deepEqual(statuses, ['Resolved', 'Resolved', 'Resolved', 'Resolved', 'Resolved', 'Resolved', 'Resolved', 'Closed', 'Closed', 'Closed', 'Closed', 'Closed']);
  assert.deepEqual(addBackgroundSamples(data, { now: NOW }), [], 'otra vez, nada');
  assert.deepEqual(addBackgroundSamples(emptyData(), { now: NOW }), []);
});
