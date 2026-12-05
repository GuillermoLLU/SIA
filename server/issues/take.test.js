import test from 'node:test';
import assert from 'node:assert/strict';
import { takeValues } from './take.js';

test('una Asignada sin nadie pasa a En curso, con quien la coge de asignado', () => {
  assert.deepEqual(takeValues({ status: 'ASSIGNED', assignee: '' }, 'Ana López'), { Assignee: 'Ana López', Status: 'In Progress' });
});

test('una Asignada que ya lleva mi nombre solo pasa a En curso', () => {
  assert.deepEqual(takeValues({ status: 'ASSIGNED', assignee: 'ANA LOPEZ GARCIA' }, 'Ana López'), { Status: 'In Progress' });
});

test('quitársela a un compañero: En curso o Pendiente siguen igual y solo cambia el asignado', () => {
  assert.deepEqual(takeValues({ status: 'IN_PROGRESS', assignee: 'Luis Pérez' }, 'Ana López'), { Assignee: 'Ana López' });
  assert.deepEqual(takeValues({ status: 'PENDING', assignee: 'Luis Pérez' }, 'Ana López'), { Assignee: 'Ana López' });
});

test('si ya es mía y está En curso, no cambia nada', () => {
  assert.equal(takeValues({ status: 'IN_PROGRESS', assignee: 'Ana López' }, 'Ana López'), null);
});
