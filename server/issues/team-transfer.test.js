import test from 'node:test';
import assert from 'node:assert/strict';
import { teamTransfer, inOurQueue, tagNames, OFFICE_GROUP } from './team-transfer.js';

const SGA = { id: 'INC1', sisu: false, tags: 'PRIO', serviceType: 'User Service Restoration' };
const SISU = { id: 'INC2', sisu: true, tags: 'SISUINC;PRIO=1', serviceType: 'User Service Restoration' };

test('a SISU, solo desde SGA: la etiqueta SISUINC, Asignada y sin responsable, con el motivo como nota interna', () => {
  assert.deepEqual(teamTransfer('sisu', SGA, ' Es de SISU '), {
    name: 'AYS SOPORTE - SISU', values: { Tags: 'PRIO;SISUINC', Status: 'Assigned', Assignee: null },
    note: { body: 'Traspasada a AYS SOPORTE - SISU: Es de SISU', visibility: 'internal', tag: null },
  });
  assert.equal(teamTransfer('sisu', { ...SGA, tags: '' }, 'x').values.Tags, 'SISUINC');
  assert.match(teamTransfer('sisu', SISU, 'x').error, /no se traspasa una incidencia de SISU/);
});

test('a SGA, solo desde SISU: sin la etiqueta SISUINC (las demás se quedan), Asignada y sin responsable', () => {
  assert.deepEqual(teamTransfer('sga', SISU, 'x').values, { Tags: 'PRIO=1', Status: 'Assigned', Assignee: null });
  assert.equal(teamTransfer('sga', { ...SISU, tags: 'SISUINC' }, 'x').values.Tags, null, 'sin ninguna, vacía');
  assert.match(teamTransfer('sga', SGA, 'x').error, /no se traspasa una incidencia de SGA/);
});

test('a Peticiones, T-Systems y Oficina técnica: lo de cada uno y su nota, tal cual (la de Peticiones, [ACT] interna)', () => {
  assert.deepEqual(teamTransfer('peticion', SGA, 'Etiquetamos este ticket como petición'), {
    name: 'Peticiones', values: { 'Service Type': 'User Service Request' }, note: { body: 'Etiquetamos este ticket como petición', visibility: 'internal', tag: 'ACT' },
  });
  assert.match(teamTransfer('peticion', { ...SGA, serviceType: 'User Service Request' }, 'x').error, /que ya es una petición/);
  assert.deepEqual(teamTransfer('tsys', SGA, '@TSYS, revisadla'), { name: 'T-Systems', values: { Tags: 'PRIO;TSYS' }, note: { body: '@TSYS, revisadla', visibility: 'internal', tag: null } });
  assert.deepEqual(teamTransfer('oficina', SISU, '@OTN2').values, { 'Assigned Group': OFFICE_GROUP, Status: 'Assigned', Assignee: null });
  assert.equal(teamTransfer('nadie', SGA, 'x').error, 'Ese equipo no existe.');
  assert.equal(teamTransfer('tsys', SGA, '  ').error, 'Escribe la nota del traspaso.');
});

test('de nuestra cola: no las peticiones del servicio ni las de T-Systems', () => {
  assert.equal(inOurQueue(SGA), true);
  assert.equal(inOurQueue({ ...SGA, serviceType: 'User Service Request' }), false);
  assert.equal(inOurQueue({ ...SGA, tags: 'TSYS=1' }), false);
  assert.deepEqual(tagNames(' A ; B=x;;'), ['A', 'B']);
});
