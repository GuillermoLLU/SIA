import test from 'node:test';
import assert from 'node:assert/strict';
import { phasesOf } from '../reattach.js';
import { PHASES, CSV_PHASES, CLEAR_PHASES } from '../progress.js';
import { AVANCE } from './constantes.js';

test('phasesOf: con una tarea en curso, las fases de esa tarea', () => {
  assert.equal(phasesOf({ progress: AVANCE, task: 'update' }, false), PHASES);
  assert.equal(phasesOf({ progress: AVANCE, task: 'csv' }, false), CSV_PHASES);
  assert.equal(phasesOf({ progress: AVANCE, task: 'clear' }, false), CLEAR_PHASES);
});

test('phasesOf: sin nada en curso, o si esta misma pantalla ya la está siguiendo, null', () => {
  assert.equal(phasesOf({ progress: null, task: null }, false), null);
  assert.equal(phasesOf({}, false), null);
  assert.equal(phasesOf({ progress: AVANCE, task: 'update' }, true), null);
});

test('phasesOf: una tarea vacía, ausente o que no es de Métricas, null', () => {
  for (const task of [undefined, null, '', 'otra', 'UPDATE', 'toString', '__proto__', 5]) assert.equal(phasesOf({ progress: AVANCE, task }, false), null, String(task));
});
