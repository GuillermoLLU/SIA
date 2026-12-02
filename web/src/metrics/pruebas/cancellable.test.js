import test from 'node:test';
import assert from 'node:assert/strict';
import { cancellable } from '../cancellable.js';
import { PHASES, CSV_PHASES, CLEAR_PHASES } from '../progress.js';

test('cancellable: se cancela mientras no ha entrado nada (preparar, conectar, descargar o leer el CSV)', () => {
  for (const phase of ['prepare', 'connect', 'download']) assert.equal(cancellable(phase), true, phase);
});

test('cancellable: ya no se cancela al recalcular, al traer los tickets de Jira ni al borrar el histórico', () => {
  for (const phase of ['compute', 'jira', 'clear']) assert.equal(cancellable(phase), false, phase);
});

test('cancellable: cada fase de las tres tareas tiene su respuesta, y la última de cada una no se cancela', () => {
  for (const phases of [PHASES, CSV_PHASES, CLEAR_PHASES]) {
    assert.equal(cancellable(phases.at(-1).id), false, phases.at(-1).id);
    for (const { id } of phases) assert.equal(typeof cancellable(id), 'boolean');
  }
});

test('cancellable: una fase vacía, ausente o desconocida se puede cancelar', () => {
  for (const phase of [undefined, null, '', 'otra', 'JIRA']) assert.equal(cancellable(phase), true, String(phase));
});
