import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seccion } from '../ayudantes-seccion.js';

test('el título de una sección de la pestaña', () => {
  assert.equal(seccion('¿Dónde?'), '<h2 class="mt-sec">¿Dónde?</h2>');
});
