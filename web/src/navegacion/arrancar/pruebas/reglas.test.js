import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pasosDe, quiereElDock } from '../ayudantes.js';

test('el ratón en la franja de abajo, donde va el dock, lo adelanta; fuera de ella o de la ventana, no; en una ventana sin alto, el 0 cuenta', () => {
  assert.deepEqual([quiereElDock(790, 800), quiereElDock(800, 800), quiereElDock(729, 800), quiereElDock(728, 800), quiereElDock(801, 800), quiereElDock(0, 0)], [true, true, true, false, false, true]);
});

test('con la portada, el campo y luego las barras; si no, las barras al momento', () => {
  assert.deepEqual([pasosDe('hero'), pasosDe('chat'), pasosDe('')], [[[750, 'asking'], [1500, 'ready']], [[0, 'ready']], [[0, 'ready']]]);
});

