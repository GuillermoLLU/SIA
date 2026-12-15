import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nombreValido, vinculoDe } from '../ayudantes.js';
import { ISSUES } from './constantes.js';

test('un nombre vale con 1 a 80 caracteres sin contar los espacios de los lados; un emoji cuenta como uno', () => {
  assert.deepEqual(
    ['A', ' x ', 'x'.repeat(80), '😀'.repeat(80), '', '   ', 'x'.repeat(81), '😀'.repeat(81), null, undefined, 12].map(nombreValido),
    [true, true, true, true, false, false, false, false, false, false, false],
  );
});

test('el vínculo: con un solo asignado que coincide, su nombre; con varios, cuántos sin sus nombres; con ninguno, cero', () => {
  assert.deepEqual([
    vinculoDe(ISSUES, 'JAVIER VARELA GONZÁLEZ'),
    vinculoDe(ISSUES, 'maria alvarez'),
    vinculoDe(ISSUES, 'JAVIER VARELA'),
    vinculoDe(ISSUES, 'PEPE PEREZ'),
    vinculoDe(ISSUES, 'JAVIER'),
    vinculoDe([], 'JAVIER VARELA'),
  ], [
    { matches: 1, name: 'JAVIER VARELA GONZALEZ' },
    { matches: 1, name: 'MARÍA PÉREZ ÁLVAREZ' },
    { matches: 2, name: null },
    { matches: 0, name: null },
    { matches: 0, name: null },
    { matches: 0, name: null },
  ]);
});
