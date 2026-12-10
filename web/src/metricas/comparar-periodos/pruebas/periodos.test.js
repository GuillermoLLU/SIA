import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comparar, conSuRango } from './ayudantes.js';
import { IGUALES, MAS_CORTO, MAS_LARGO, SIN_ANTERIOR, VACIO } from './constantes.js';
import { SALIDA_IGUALES, SALIDA_MAS_CORTO, SALIDA_MAS_LARGO, SALIDA_SIN_ANTERIOR, SALIDA_VACIO, SALIDA_CON_SU_RANGO } from './constantes-salidas.js';

test('dos periodos de la misma duración: las seis cifras de cada uno, con el nombre y las fechas de cada periodo', () => {
  assert.equal(comparar(IGUALES), SALIDA_IGUALES);
});

test('el primero, más largo: sus incidencias, en su media para la duración del segundo', () => {
  assert.equal(comparar(MAS_LARGO), SALIDA_MAS_LARGO);
});

test('el segundo, más largo: sus incidencias, en su media para la duración del primero', () => {
  assert.equal(comparar(MAS_CORTO), SALIDA_MAS_CORTO);
});

test('un periodo sin datos lo dice y no escala las incidencias', () => {
  assert.equal(comparar(SIN_ANTERIOR), SALIDA_SIN_ANTERIOR);
});

test('dos periodos sin incidencias: las cifras, con raya', () => {
  assert.equal(comparar(VACIO), SALIDA_VACIO);
});

test('un periodo que se llama como sus fechas no las repite', () => {
  assert.equal(comparar({ a: conSuRango(IGUALES.a), b: conSuRango(IGUALES.b) }), SALIDA_CON_SU_RANGO);
});
