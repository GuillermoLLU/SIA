import { test } from 'node:test';
import assert from 'node:assert/strict';
import { claramentePeor } from '../ayudantes-reglas.js';
import { porCabeza } from '../ayudantes-lados.js';
import { MINIMO_DE_INCIDENCIAS, MINIMO_PARA_MEJOR, PEOR } from '../constantes-reglas.js';
import { NOTA_DE_PEOR, NOTA_DEL_MES } from '../constantes-notas.js';
import { POR_CABEZA, SIN_POR_CABEZA } from './constantes-lados.js';

test('los umbrales: con menos de 30 incidencias una cifra no se marca peor; con menos de 10 no se marca quién va mejor; peor, un 15 %', () => {
  assert.deepEqual([MINIMO_DE_INCIDENCIAS, MINIMO_PARA_MEJOR, PEOR], [30, 10, 0.15]);
});

test('claramente peor: más de un 15 % y, en los porcentajes, al menos un punto', () => {
  assert.deepEqual([claramentePeor(0.2, 0.1, 'low'), claramentePeor(0.1, 0.2, 'high'), claramentePeor(0.11, 0.1, 'low'), claramentePeor(0.007, 0.005, 'low'), claramentePeor(120, 100, 'low')], [true, true, false, false, true]);
});

test('claramente peor, justo en el 15 % y justo en el punto', () => {
  assert.deepEqual([claramentePeor(114.9, 100, 'low'), claramentePeor(115.1, 100, 'low'), claramentePeor(85, 100, 'high'), claramentePeor(84.9, 100, 'high'), claramentePeor(0.11, 0.1, 'high'), claramentePeor(0.5, 0.6, 'high'), claramentePeor(0.5, 1, 'high'), claramentePeor(100 * (1 + PEOR), 100, 'low'), claramentePeor(0.02, 0.01, 'low')], [false, true, false, true, false, true, true, false, true]);
});

test('claramente peor: sin un sentido mejor o sin una de las dos cifras, no', () => {
  assert.deepEqual([claramentePeor(0.2, 0.1, null), claramentePeor(null, 0.1, 'low'), claramentePeor(0.2, null, 'low'), claramentePeor(0, 0.5, 'high'), claramentePeor(0, 0.5, null)], [false, false, false, true, false]);
});

test('cuántas cabezas tiene cada lado: comparando con personas, las de su equipo, y al menos una; si no, una', () => {
  assert.deepEqual([porCabeza(POR_CABEZA), porCabeza(SIN_POR_CABEZA)], [[3, 1], [1, 1]]);
});

test('las notas de las tablas: lo que va peor, con sus umbrales, y el mes incompleto', () => {
  assert.equal(NOTA_DE_PEOR, 'En ocre, lo que va un 15 % o más peor que el total (con al menos 30 incidencias).');
  assert.match(NOTA_DEL_MES, /^Por mes de apertura\. \* mes incompleto/);
});
