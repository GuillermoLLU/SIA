import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aSuNombre } from '../ayudantes-coger.js';
import { issue } from './ayudantes.js';

test('coger: pasa a su nombre en Remedy, sin cambiar de estado', () => {
  for (const cambios of [{}, { status: 'IN_PROGRESS', assignee: 'Luis Pérez' }, { status: 'PENDING', assignee: 'LUIS PEREZ' }]) {
    assert.deepEqual(aSuNombre(issue('INC1', cambios), 'Ana López'), { Assignee: 'Ana López' });
  }
});

test('coger una que ya lleva su nombre no cambia nada', () => assert.equal(aSuNombre(issue('INC1', { assignee: 'ANA LOPEZ GARCIA' }), 'Ana López'), null));
