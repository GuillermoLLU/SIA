import { test } from 'node:test';
import assert from 'node:assert/strict';
import { globs } from '../globs.js';

test('un patrón por carpeta, buscando a cualquier profundidad', () => {
  assert.deepEqual(globs(['a', 'b/c'], '*.test.js'), ['a/**/*.test.js', 'b/c/**/*.test.js']);
});

test('sin carpetas, sin patrones', () => {
  assert.deepEqual(globs([], '*.test.js'), []);
});
