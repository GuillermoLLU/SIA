import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuando, nombreDelEstado } from '../ayudantes-reglas.js';

test('cuándo, de una fecha de Remedy: el día y el mes y la hora; sin fecha, una raya', () => {
  assert.deepEqual([cuando('2026-10-04 11:44'), cuando(''), cuando(undefined)], ['04/10 11:44', '—', '—']);
});

test('el nombre de un estado, en los dos formatos de Remedy; uno que no se conoce, tal cual', () => {
  assert.deepEqual(['ASSIGNED', 'In Progress', 'Closed', 'Cancelled', 'Algo nuevo'].map(nombreDelEstado), ['Asignada', 'En curso', 'Cerrada', 'Cancelada', 'Algo nuevo']);
});

test('sin estado, vacío o ausente, no hay nombre que poner', () => {
  assert.deepEqual([nombreDelEstado(''), nombreDelEstado(undefined)], ['', undefined]);
});

test('una cadena que no es una fecha de Remedy sale troceada tal cual: las fechas las da el bridge ya en «AAAA-MM-DD HH:MM»', () => {
  assert.deepEqual([cuando('ayer'), cuando('2026-10-04')], ['/ ', '04/10 ']);
});
