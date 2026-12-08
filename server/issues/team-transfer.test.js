import test from 'node:test';
import assert from 'node:assert/strict';
import { teamTransfer, inOurQueue, tagNames, OFFICE_GROUP } from './team-transfer.js';

const SGA = { id: 'INC1', sisu: false, tags: 'PRIO', serviceType: 'User Service Restoration' };
const SISU = { id: 'INC2', sisu: true, tags: 'SISUINC;PRIO=1', serviceType: 'User Service Restoration' };

test('a SISU, solo desde SGA: la etiqueta SISUINC y sigue siendo de quien la tiene; devolverla a la cola, si lo elige', () => {
  assert.deepEqual(teamTransfer('sisu', SGA, ' Es de SISU '), {
    name: 'AYS SOPORTE - SISU', values: { TAGS: 'PRIO;SISUINC' },
    note: { body: 'Traspasada a AYS SOPORTE - SISU: Es de SISU', visibility: 'internal', tag: null }, leaves: false,
  });
  const back = teamTransfer('sisu', SGA, 'x', { release: true });
  assert.deepEqual([back.values, back.leaves], [{ TAGS: 'PRIO;SISUINC', Status: 'Assigned', Assignee: null }, true]);
  assert.equal(teamTransfer('sisu', { ...SGA, tags: '' }, 'x').values.TAGS, 'SISUINC');
  assert.match(teamTransfer('sisu', SISU, 'x').error, /no se traspasa una incidencia de SISU/);
});

test('a SGA, solo desde SISU: sin la etiqueta SISUINC (las demás se quedan); devolverla a la cola, opcional', () => {
  assert.deepEqual(teamTransfer('sga', SISU, 'x').values, { TAGS: 'PRIO=1' });
  assert.deepEqual(teamTransfer('sga', SISU, 'x', { release: true }).values, { TAGS: 'PRIO=1', Status: 'Assigned', Assignee: null });
  assert.equal(teamTransfer('sga', { ...SISU, tags: 'SISUINC' }, 'x').values.TAGS, null, 'sin ninguna, vacía');
  assert.match(teamTransfer('sga', SGA, 'x').error, /no se traspasa una incidencia de SGA/);
});

test('a Peticiones, T-Systems y Oficina técnica: lo de cada uno, su nota tal cual (la de Peticiones, [ACT] interna) y siempre sale de la cola', () => {
  assert.deepEqual(teamTransfer('peticion', SGA, 'Etiquetamos este ticket como petición'), {
    name: 'Peticiones', values: { 'Service Type': 'User Service Request' }, note: { body: 'Etiquetamos este ticket como petición', visibility: 'internal', tag: 'ACT' }, leaves: true,
  });
  assert.match(teamTransfer('peticion', { ...SGA, serviceType: 'User Service Request' }, 'x').error, /que ya es una petición/);
  assert.deepEqual(teamTransfer('tsys', SGA, '@TSYS, revisadla'), { name: 'T-Systems', values: { TAGS: 'PRIO;TSYS' }, note: { body: '@TSYS, revisadla', visibility: 'internal', tag: null }, leaves: true });
  assert.deepEqual(teamTransfer('oficina', SISU, '@OTN2', { release: false }).values, { 'Assigned Group': OFFICE_GROUP, Status: 'Assigned', Assignee: null }, 'aunque no se elija devolverla');
  assert.equal(teamTransfer('nadie', SGA, 'x').error, 'Ese equipo no existe.');
  assert.equal(teamTransfer('tsys', SGA, '  ').error, 'Escribe la nota del traspaso.');
});

test('de nuestra cola: no las peticiones del servicio ni las de T-Systems', () => {
  assert.equal(inOurQueue(SGA), true);
  assert.equal(inOurQueue({ ...SGA, serviceType: 'User Service Request' }), false);
  assert.equal(inOurQueue({ ...SGA, tags: 'TSYS=1' }), false);
  assert.deepEqual(tagNames(' A ; B=x;;'), ['A', 'B']);
});
