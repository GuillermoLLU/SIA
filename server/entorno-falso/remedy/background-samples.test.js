import test from 'node:test';
import assert from 'node:assert/strict';
import { addBackgroundSamples, sourcesOf, centerOf, PER_CENTER } from './background-samples.js';
import { createRemedy, emptyData, nextId, INCIDENT, ASSOCIATION, WORKLOG } from './remedy.js';

const NOW = new Date('2026-12-07T12:00:00Z');
const open = (data, number, center, module, o = {}) => data.incidents.push({
  'Request ID': nextId(data, INCIDENT), 'Incident Number': number, Description: `${center} Alta ECOM - Falla ${module}`, 'Detailed Decription': `No va ${module}`,
  Priority: 'High', Status: 'Assigned', 'Assigned Group': 'AYS SOPORTE', 'Product Categorization Tier 1': `AYS ${center}`, 'Product Categorization Tier 3': module, ...o,
});
const sample = () => {
  const data = emptyData();
  open(data, 'INC3', '100297', 'EPAC');
  open(data, 'INC1', '100297', 'EPAC');
  open(data, 'INC2', '100297', 'ORDERS');
  open(data, 'INC5', '100297', 'STOCK');                          // un tercero del mismo centro: ya no cabe
  open(data, 'INC6', '100999', 'EPAC');
  open(data, 'INC4', '100888', 'EPAC', { Status: 'Resolved' });   // resuelta: no es fuente
  open(data, 'INC7', '', 'EPAC', { Description: 'Sin centro' });   // sin centro: tampoco
  return data;
};

test('el centro: el código con que empieza el resumen', () => {
  assert.equal(centerOf({ Description: '100297 Alta ECOM' }), '100297');
  assert.equal(centerOf({ Description: 'Sin centro' }), '');
});

test('las fuentes: de cada centro, hasta dos abiertas, de módulos distintos primero, por orden de número', () => {
  assert.equal(PER_CENTER, 2);
  assert.deepEqual(sourcesOf(sample()).map((i) => i['Incident Number']), ['INC1', 'INC2', 'INC6']);
  const one = emptyData();
  open(one, 'INC1', '100297', 'EPAC');
  open(one, 'INC2', '100297', 'EPAC');
  assert.deepEqual(sourcesOf(one).map((i) => i['Incident Number']), ['INC1', 'INC2'], 'del mismo módulo, si no hay otro');
});

test('los antecedentes de ejemplo: resueltos o cerrados, con el centro, la categorización y el resumen de su abierta', () => {
  const data = sample();
  const added = addBackgroundSamples(data, { now: NOW });
  assert.deepEqual(added, [{ number: 'INC900000000001', source: 'INC1' }, { number: 'INC900000000002', source: 'INC2' }, { number: 'INC900000000003', source: 'INC6' }]);
  const [a, b] = added.map(({ number }) => data.incidents.find((i) => i['Incident Number'] === number));
  assert.deepEqual([a.Status, a.Description, a['Product Categorization Tier 3'], a.Priority, a['Assigned Group']], ['Resolved', '100297 Alta ECOM - Falla EPAC', 'EPAC', 'High', 'AYS SOPORTE']);
  assert.equal(a['Last Resolved Date'], '2026-12-06T12:00:00.000Z', 'hace un día');
  assert.ok(a['Reported Date'] < a['Last Resolved Date'] && a.Resolution);
  assert.equal(b['Last Resolved Date'], '2026-12-04T12:00:00.000Z', 'el siguiente, otra fecha');
  assert.deepEqual(data.worklogs.map((w) => w['Detailed Description'].slice(0, 12)), ['[RESOLUCION]', '[RESOLUCION]', '[RESOLUCION]']);
});

test('un grupo con antecedentes: la abierta de la que sale el primero queda como su hija, una sola vez', () => {
  const data = sample();
  addBackgroundSamples(data, { now: NOW });
  assert.deepEqual(data.associations.map((x) => [x['Request ID01'], x['Request ID02'], x['Association Type01']]), [['INC1', 'INC900000000001', 'Duplicate of']]);
  assert.equal(createRemedy(data).search({ access: 'read' }, ASSOCIATION).length, 1, 'se lee como cualquier relación');
  open(data, 'INC8', '100555', 'EPAC');
  addBackgroundSamples(data, { now: NOW });
  assert.equal(data.associations.length, 1, 'al completar otro centro, no otro grupo');
  assert.equal(createRemedy(data).search({ access: 'read' }, WORKLOG, { q: `'Incident Number' = "INC900000000004"` }).length, 1);
});

test('volver a añadirlos solo completa los centros que no tienen ninguno, con números y fechas que siguen', () => {
  const data = sample();
  addBackgroundSamples(data, { now: NOW });
  assert.deepEqual(addBackgroundSamples(data, { now: NOW }), [], 'todos los centros, cubiertos');
  open(data, 'INC9', '100555', 'ORDERS');
  const more = addBackgroundSamples(data, { now: NOW });
  assert.deepEqual(more, [{ number: 'INC900000000004', source: 'INC9' }]);
  assert.equal(data.incidents.find((i) => i['Incident Number'] === 'INC900000000004')['Last Resolved Date'], '2026-11-27T12:00:00.000Z', 'la cuarta fecha: hace 10 días');
  assert.deepEqual(addBackgroundSamples(emptyData(), { now: NOW }), []);
});

test('las de hace más de un mes, cerradas', () => {
  const data = emptyData();
  for (let k = 0; k < 12; k++) open(data, `INC${100 + k}`, String(100000 + k), 'EPAC');
  const statuses = addBackgroundSamples(data, { now: NOW }).map(({ number }) => data.incidents.find((i) => i['Incident Number'] === number).Status);
  assert.deepEqual(statuses, ['Resolved', 'Resolved', 'Resolved', 'Resolved', 'Resolved', 'Resolved', 'Resolved', 'Closed', 'Closed', 'Closed', 'Closed', 'Closed']);
});
