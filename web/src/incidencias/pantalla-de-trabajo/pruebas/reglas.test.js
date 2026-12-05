import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pestanaAlAbrir } from '../ayudantes-reglas.js';

test('al volver a abrir la misma issue, sale en la pestaña en la que se dejó', () => {
  assert.deepEqual([pestanaAlAbrir({ abierta: 'INC1', pestana: 'notes' }, 'INC1'), pestanaAlAbrir({ abierta: 'INC1', pestana: 'related' }, 'INC1')], ['notes', 'related']);
});

test('al abrir otra issue, o la primera de todas, sale en Detalle', () => {
  assert.deepEqual([pestanaAlAbrir({ abierta: 'INC1', pestana: 'notes' }, 'INC2'), pestanaAlAbrir({ abierta: null, pestana: 'detail' }, 'INC1'), pestanaAlAbrir({ abierta: 'INC1', pestana: 'notes' }, '')], ['detail', 'detail', 'detail']);
});
