import { test } from 'node:test';
import assert from 'node:assert/strict';
import { proyectosDe } from '../ayudantes.js';

for (const [concesiones, proyectos] of [
  [[], []],
  [[{ projects: { id: 1, name: 'A' } }], [{ id: 1, name: 'A' }]],
  [[{ projects: { id: 1, name: 'A' } }, { projects: { id: 1, name: 'A' } }, { projects: { id: 2, name: 'B' } }], [{ id: 1, name: 'A' }, { id: 2, name: 'B' }]],
  [[{ projects: null }, { projects: { id: 2, name: 'B', otro: 1 } }], [{ id: 2, name: 'B' }]],
]) {
  test(`los proyectos de unas concesiones, una vez cada uno: ${JSON.stringify(concesiones)}`, () => {
    assert.deepEqual(proyectosDe(concesiones), proyectos);
  });
}
