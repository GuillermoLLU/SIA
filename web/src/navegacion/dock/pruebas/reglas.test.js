import { test } from 'node:test';
import assert from 'node:assert/strict';
import { llevaDock } from '../ayudantes.js';
import { DE_TODO, DE_UNA } from './constantes.js';

test('hay dock con más de un destino; con uno o ninguno, no', () => {
  assert.deepEqual([llevaDock(DE_TODO), llevaDock(DE_UNA), llevaDock({ views: ['issues', 'backlog'] }), llevaDock({})], [true, false, true, false]);
});

