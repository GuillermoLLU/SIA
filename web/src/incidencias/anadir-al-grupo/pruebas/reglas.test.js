import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeAnadir, estadoDelPaso, hijasEnTexto } from '../ayudantes-reglas.js';

for (const [caso, args, estado] of [
  ['el paso en el que se está', [2, 2, 2, false], 'actual'],
  ['el 1, que ya está hecho al estar en un grupo', [1, 2, 2, false], 'hecho'],
  ['el 1, también con lo guardado', [1, 3, 3, true], 'hecho'],
  ['el 2, tras añadir', [2, 3, 3, true], 'hecho'],
  ['el 2, tras seguir sin añadir', [2, 3, 3, false], 'abierto'],
  ['el 3, aún sin ver', [3, 2, 2, false], 'cerrado'],
  ['el 3, ya visto, desde el 2', [3, 2, 3, false], 'abierto'],
  ['el 3, aún sin ver, con lo guardado', [3, 2, 2, true], 'cerrado'],
]) {
  test(`el estado del paso: ${caso}, ${estado}`, () => assert.equal(estadoDelPaso(...args), estado));
}

test('el aviso de añadir al grupo: cuántas, en singular o plural, y en qué mesa', () => {
  assert.deepEqual([avisoDeAnadir({ added: ['INC3'], holder: 'Luis' }), avisoDeAnadir({ added: ['INC3', 'INC4'], holder: 'Ana' })], ['Añadida 1 incidencia al grupo, en la mesa de Luis. En Remedy queda pendiente.', 'Añadidas 2 incidencias al grupo, en la mesa de Ana. En Remedy queda pendiente.']);
});

test('las hijas en texto: una en singular, ninguna o varias en plural', () => {
  assert.deepEqual([hijasEnTexto(0), hijasEnTexto(1), hijasEnTexto(2), hijasEnTexto(120)], ['0 hijas', '1 hija', '2 hijas', '120 hijas']);
});

test('el aviso de añadir al grupo con el máximo de 50 y con una lista vacía, que el bridge no admite, dice cuántas tal cual', () => {
  assert.deepEqual([avisoDeAnadir({ added: Array.from({ length: 50 }, (_, k) => `INC${k}`), holder: 'Luis' }), avisoDeAnadir({ added: [], holder: 'Luis' })], ['Añadidas 50 incidencias al grupo, en la mesa de Luis. En Remedy queda pendiente.', 'Añadidas 0 incidencias al grupo, en la mesa de Luis. En Remedy queda pendiente.']);
});
