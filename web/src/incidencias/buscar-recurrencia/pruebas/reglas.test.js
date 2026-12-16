import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeAnadir, avisoDeGrupo, avisoDeVinculo, estadoDelPaso, hijasEnTexto, pasosDe, primerPaso } from '../ayudantes-reglas.js';
import { PASOS, PASOS_AL_ANADIR } from '../constantes.js';

test('el aviso de vincular: con quién y en qué mesa, y lo que queda pendiente', () => {
  assert.equal(avisoDeVinculo({ parent: 'INC2', holder: 'Luis' }), 'Vinculada a INC2 y en la mesa de Luis. El estado en Remedy y la unión al escalado quedan pendientes.');
});

test('el aviso de crear un grupo: su padre y en qué mesa', () => {
  assert.equal(avisoDeGrupo({ parent: 'INC1', holder: 'Ana' }), 'Grupo creado con INC1 de padre, en la mesa de Ana. En Remedy queda pendiente.');
});

test('las hijas en texto: una en singular, ninguna o varias en plural', () => {
  assert.deepEqual([hijasEnTexto(0), hijasEnTexto(1), hijasEnTexto(2), hijasEnTexto(120)], ['0 hijas', '1 hija', '2 hijas', '120 hijas']);
});

for (const [caso, args, estado] of [
  ['el paso en el que se está', [2, 2, 2, false], 'actual'],
  ['el actual, aunque ya se haya guardado', [3, 3, 3, true], 'actual'],
  ['uno ya visto, sin guardar nada', [1, 2, 2, false], 'abierto'],
  ['el último visto desde uno anterior', [2, 1, 2, false], 'abierto'],
  ['uno aún sin ver', [3, 2, 2, false], 'cerrado'],
  ['uno sin ver desde el primero', [2, 1, 1, false], 'cerrado'],
  ['uno anterior, con lo guardado', [1, 3, 3, true], 'hecho'],
  ['el 2, con lo guardado', [2, 3, 3, true], 'hecho'],
  ['uno posterior aún sin ver, con lo guardado', [3, 2, 2, true], 'cerrado'],
  ['uno posterior ya visto, con lo guardado', [3, 2, 3, true], 'abierto'],
]) {
  test(`el estado del paso: ${caso}, ${estado}`, () => assert.equal(estadoDelPaso(...args), estado));
}

test('el aviso de añadir al grupo: cuántas, en singular o plural, y en qué mesa', () => {
  assert.deepEqual([avisoDeAnadir({ added: ['INC3'], holder: 'Luis' }), avisoDeAnadir({ added: ['INC3', 'INC4'], holder: 'Ana' })], ['Añadida 1 incidencia al grupo, en la mesa de Luis. En Remedy queda pendiente.', 'Añadidas 2 incidencias al grupo, en la mesa de Ana. En Remedy queda pendiente.']);
});

test('en un grupo, los pasos son los de añadir y se empieza en el 2; sin grupo, los de siempre desde el 1', () => {
  assert.deepEqual([pasosDe({ id: 'INC9' }), pasosDe(null), primerPaso({ id: 'INC9' }), primerPaso(null)], [PASOS_AL_ANADIR, PASOS, 2, 1]);
});
