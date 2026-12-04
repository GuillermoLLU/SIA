import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nombreDelEstado } from '../ayudantes-reglas.js';

test('el nombre de un estado, en los dos formatos de Remedy; uno que no se conoce, tal cual', () => {
  assert.deepEqual(['ASSIGNED', 'In Progress', 'Closed', 'Cancelled', 'Algo nuevo'].map(nombreDelEstado), ['Asignada', 'En curso', 'Cerrada', 'Cancelada', 'Algo nuevo']);
});

test('sin estado, vacío o ausente, no hay nombre que poner', () => {
  assert.deepEqual([nombreDelEstado(''), nombreDelEstado(undefined)], ['', undefined]);
});
