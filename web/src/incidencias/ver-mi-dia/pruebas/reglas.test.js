import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relleno } from '../ayudantes-reglas.js';
import { EMPIEZA_EL_OBJETIVO } from '../constantes.js';

test('la barra se llena con las resueltas sobre el máximo del objetivo, hasta llenarse del todo', () => {
  assert.deepEqual([relleno(0), relleno(10), relleno(15), relleno(19), relleno(20), relleno(21), relleno(500)], [0, 50, 75, 95, 100, 100, 100]);
});

test('una cuenta negativa deja la barra por debajo de cero, tal cual', () => {
  assert.equal(relleno(-2), -10);
});

test('la marca del objetivo va donde empieza: el mínimo sobre el máximo', () => {
  assert.equal(EMPIEZA_EL_OBJETIVO, 75);
});
