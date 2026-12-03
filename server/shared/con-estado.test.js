import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conEstado } from './con-estado.js';

test('un error con el estado HTTP con que responde la ruta y su motivo', () => {
  const error = conEstado(409, 'Ya existe.');
  assert.deepEqual([error instanceof Error, error.status, error.message], [true, 409, 'Ya existe.']);
});
