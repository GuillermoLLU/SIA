import test from 'node:test';
import assert from 'node:assert/strict';
import { takeValues, startSteps } from './take.js';

test('coger: pasa a mi nombre sin cambiar de estado', () => {
  assert.deepEqual(takeValues({ status: 'ASSIGNED', assignee: '' }, 'Ana López'), { Assignee: 'Ana López' });
  assert.deepEqual(takeValues({ status: 'IN_PROGRESS', assignee: 'Luis Pérez' }, 'Ana López'), { Assignee: 'Ana López' });
  assert.deepEqual(takeValues({ status: 'PENDING', assignee: 'Luis Pérez' }, 'Ana López'), { Assignee: 'Ana López' });
});

test('coger una que ya lleva mi nombre no cambia nada', () => {
  assert.equal(takeValues({ status: 'ASSIGNED', assignee: 'ANA LOPEZ GARCIA' }, 'Ana López'), null);
});

test('empezar: una Asignada pasa a En curso; sin responsable en Remedy, antes pasa a quien empieza', () => {
  assert.deepEqual(startSteps({ status: 'ASSIGNED', assignee: 'Ana López' }, 'Ana López'), [{ Status: 'In Progress' }]);
  assert.deepEqual(startSteps({ status: 'ASSIGNED', assignee: '' }, 'Ana López'), [{ Assignee: 'Ana López' }, { Status: 'In Progress' }]);
});

test('empezar una que ya está En curso, Pendiente o Resuelta no cambia nada', () => {
  for (const status of ['IN_PROGRESS', 'PENDING', 'RESOLVED']) assert.deepEqual(startSteps({ status, assignee: 'Ana López' }, 'Ana López'), []);
});
