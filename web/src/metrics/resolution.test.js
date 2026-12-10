import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escalated, toggleProject } from './resolution.js';

test('escalada, como en la #48: la que ha estado en Pendiente de un tercero, tenga o no ticket', () => {
  const esc = escalated({ C: { fl: [131072, 0, 131072 | 512], vt: [0, 1, 1] } });
  assert.deepEqual([0, 1, 2].map(esc), [true, false, true]);
});

test('elegir proyectos: clic, solo ese (otra vez, quitarlo); con Ctrl, se añaden y se quitan, sin pasar del máximo', () => {
  assert.deepEqual(toggleProject([1], 3), [3]);              // otro: se cambia a ese
  assert.deepEqual(toggleProject([3], 3), []);               // el mismo: se quita
  assert.deepEqual(toggleProject([1, 2], 1), [2]);           // uno de varios: se quita ese
  assert.deepEqual(toggleProject([1, 2], 3, true), [1, 2, 3]);
  assert.deepEqual(toggleProject([1, 2], 1, true), [2]);
  assert.deepEqual(toggleProject([2], 2, true), []);
  assert.deepEqual(toggleProject([], 2, true), [2]);
  assert.deepEqual(toggleProject([1, 2, 3, 4, 5, 6, 7, 8], 99, true), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(toggleProject([1, 2, 3, 4, 5, 6, 7], 99, true), [1, 2, 3, 4, 5, 6, 7, 99]);
  assert.deepEqual(toggleProject([1, 2, 3, 4, 5, 6, 7, 8], 99), [99]);
});
