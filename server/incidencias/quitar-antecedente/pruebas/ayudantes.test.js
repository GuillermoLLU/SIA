import { test } from 'node:test';
import assert from 'node:assert/strict';
import { miembrosDe } from '../ayudantes.js';

test('los miembros del grupo: la padre primero y luego sus hijas; sin familia, solo la issue', () => {
  assert.deepEqual([miembrosDe('INC1', { parent: { id: 'INC2' }, children: [{ id: 'INC1' }, { id: 'INC3' }] }), miembrosDe('INC1', { parent: { id: 'INC1' }, children: [] }), miembrosDe('INC1', null)], [['INC2', 'INC1', 'INC3'], ['INC1'], ['INC1']]);
});
