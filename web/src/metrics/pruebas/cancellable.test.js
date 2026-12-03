import test from 'node:test';
import assert from 'node:assert/strict';
import { cancellable } from '../cancellable.js';
import { PHASES, CSV_PHASES, CLEAR_PHASES } from '../progress.js';

test('cancellable: al actualizar, se cancela en todas las fases, también al recalcular y al traer los tickets de Jira', () => {
  for (const { id } of PHASES) assert.equal(cancellable(id, PHASES), true, id);
});

test('cancellable: al cargar un CSV, se cancela mientras se lee, no al recalcular', () => {
  assert.equal(cancellable('download', CSV_PHASES), true);
  assert.equal(cancellable('compute', CSV_PHASES), false);
});

test('cancellable: borrar el histórico no se cancela', () => {
  assert.equal(cancellable('clear', CLEAR_PHASES), false);
});

test('cancellable: una fase vacía, ausente o desconocida, o sin sus fases, se puede cancelar', () => {
  for (const phase of [undefined, null, '', 'otra', 'CLEAR']) assert.equal(cancellable(phase, PHASES), true, String(phase));
  assert.equal(cancellable('compute', undefined), true);
});
