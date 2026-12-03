import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, actionsFor, CENTRE_ACTIONS } from './actions.js';

test('los nombres de las acciones que la pantalla de trabajo pinta con el suyo', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(ACTIONS).map(([clave, accion]) => [clave, accion.label])), { call: 'Llamada', contact: 'Contactar con el centro', reassign: 'Reasignar', warroom: 'Abrir WAR-ROOM', split: 'Dividir la issue', transfer: 'Traspasar' });
});

test('actionsFor: pendiente de un tercero, reclamarle; dividir, traspasar y devolver, solo si es mía en SIA', () => {
  assert.deepEqual(actionsFor({ status: 'PENDING' }, true), ['chase', 'transfer']);
  assert.deepEqual(actionsFor({ status: 'PENDING' }, false), ['chase', 'reassign'], 'de otra persona: no se traspasa, se reasigna (también a mí)');
  assert.deepEqual(actionsFor({ status: 'IN_PROGRESS', priority: 'HIGH' }, true), ['resolve', 'escalate', 'call', 'contact', 'split', 'transfer', 'release']);
  assert.deepEqual(actionsFor({ status: 'ASSIGNED', priority: 'HIGH' }, false), ['resolve', 'escalate', 'call', 'contact'], 'hablar con el centro, aunque no sea mía');
  assert.deepEqual(actionsFor({ status: 'IN_PROGRESS', priority: 'CRITICAL' }, true), ['resolve', 'escalate', 'call', 'contact', 'warroom', 'split', 'transfer', 'release'], 'una crítica: también abrir un WAR-ROOM');
  assert.deepEqual(actionsFor({ status: 'ASSIGNED', priority: 'CRITICAL' }, false), ['resolve', 'escalate', 'call', 'contact', 'warroom'], 'aunque no sea mía');
  for (const priority of ['HIGH', 'MEDIUM', 'LOW', '']) assert.ok(!actionsFor({ status: 'IN_PROGRESS', priority }, true).includes('warroom'), `${priority || 'sin criticidad'}: nunca WAR-ROOM`);
  assert.deepEqual(actionsFor({ status: 'PENDING', priority: 'CRITICAL' }, true), ['chase', 'transfer'], 'pendiente de un tercero, tampoco (ni dividirla)');
  assert.deepEqual(CENTRE_ACTIONS, ['call', 'contact']);
});
