import { test } from 'node:test';
import assert from 'node:assert/strict';
import { claramentePeor, intensidad, intensidadSuave, tendenciaDelMes, vaFueraDePlazo, variacion } from '../ayudantes-reglas.js';
import { DIA, DIAS_PARADA, DIAS_PARA_VIEJA, INTENSO, MINIMO_DE_INCIDENCIAS, MINIMO_PARA_MEJOR, MTTR_OBJETIVO, PARTE_DE_LOS_DUENOS, PEOR } from '../constantes-reglas.js';

test('los umbrales de Métricas', () => {
  assert.deepEqual([DIA, DIAS_PARA_VIEJA, DIAS_PARADA, MINIMO_DE_INCIDENCIAS, MINIMO_PARA_MEJOR, PARTE_DE_LOS_DUENOS, PEOR, MTTR_OBJETIVO, INTENSO], [1440, 15, 5, 30, 10, 0.8, 0.15, 4140, 50]);
});

test('claramente peor: un 15 % o más y, en los porcentajes, al menos un punto', () => {
  assert.deepEqual([claramentePeor(0.2, 0.1, 'low'), claramentePeor(0.1, 0.2, 'high'), claramentePeor(0.11, 0.1, 'low'), claramentePeor(0.007, 0.005, 'low'), claramentePeor(120, 100, 'low')], [true, true, false, false, true]);
});

test('claramente peor, justo en el 15 % y justo en el punto', () => {
  assert.deepEqual([claramentePeor(114.9, 100, 'low'), claramentePeor(115.1, 100, 'low'), claramentePeor(85, 100, 'high'), claramentePeor(84.9, 100, 'high'), claramentePeor(0.11, 0.1, 'high'), claramentePeor(0.5, 0.6, 'high'), claramentePeor(0.5, 1, 'high'), claramentePeor(100 * (1 + PEOR), 100, 'low'), claramentePeor(0.02, 0.01, 'low')], [false, true, false, true, false, true, true, false, true]);
});

test('claramente peor: sin un sentido mejor o sin una de las dos cifras, no', () => {
  assert.deepEqual([claramentePeor(0.2, 0.1, null), claramentePeor(null, 0.1, 'low'), claramentePeor(0.2, null, 'low'), claramentePeor(0, 0.5, 'high'), claramentePeor(0, 0.5, null)], [false, false, false, true, false]);
});

test('variación de 90 días: nada con pocas incidencias en los dos tramos; sube o baja desde un 10 %', () => {
  assert.deepEqual([variacion({ now: 10, prev: 14 }), variacion({ now: 14, prev: 15 }), variacion({ now: 15, prev: 14 })], [null, { d: -1 / 15, dir: 'flat' }, { d: 1 / 14, dir: 'flat' }]);
  assert.deepEqual([variacion({ now: 20, prev: 10 }), variacion({ now: 10, prev: 20 }), variacion({ now: 21, prev: 20 }), variacion({ now: 20, prev: 0 })], [{ d: 1, dir: 'up' }, { d: -0.5, dir: 'down' }, { d: 0.05, dir: 'flat' }, { d: 1, dir: 'up' }]);
});

test('variación justo en el 10 %, arriba y abajo: plana', () => {
  assert.deepEqual([variacion({ now: 22, prev: 20 }).dir, variacion({ now: 18, prev: 20 }).dir], ['flat', 'flat']);
});

test('intensidad: 0 sin valor; el máximo, 100; la suavizada levanta lo pequeño', () => {
  assert.deepEqual([intensidad(0, 10), intensidad(10, 10), intensidad(5, 10), intensidad(1, 10)], [0, 100, 53, 15]);
  assert.deepEqual([intensidadSuave(0, 10), intensidadSuave(10, 10), intensidadSuave(1, 10)], [0, 100, 31]);
});

test('fuera de plazo: abierta, sin pasar a En curso y pasado el SLA de inicio', () => {
  assert.deepEqual([vaFueraDePlazo(1, -1, 45, 60), vaFueraDePlazo(1, -1, 45, 45), vaFueraDePlazo(1, 10, 45, 60), vaFueraDePlazo(1, 0, 45, 60), vaFueraDePlazo(0, -1, 45, 60), vaFueraDePlazo(1, -1, -1, 60), vaFueraDePlazo(1, -1, 0, 1)], [true, false, false, false, false, false, true]);
});

test('la tendencia de un mes: la flecha, verde o roja según si mejora; igual o sin cifra, sin color', () => {
  assert.deepEqual([tendenciaDelMes(0.8, 0.7, { better: 'high' }), tendenciaDelMes(0.6, 0.7, { better: 'high' }), tendenciaDelMes(0.7, 0.7, { better: 'high' })], [{ dir: 'up', cls: 'good', value: '' }, { dir: 'down', cls: 'bad', value: '' }, { dir: 'eq', cls: '', value: '' }]);
  assert.deepEqual([tendenciaDelMes(0.7, null, { better: 'high' }), tendenciaDelMes(null, 0.7, { better: 'high' }), tendenciaDelMes(120, 100, {}), tendenciaDelMes(40, 60, { better: 'low' })], [{ dir: null, cls: '', value: '' }, { dir: null, cls: '', value: '' }, { dir: 'up', cls: '', value: '' }, { dir: 'down', cls: 'good', value: '' }]);
});

test('la cifra del mes frente a la media: mejor o peor según qué es mejor; igual, o sin «mejor», sin color', () => {
  assert.deepEqual([0.8, 0.6, 0.7, null].map((v) => tendenciaDelMes(v, null, { better: 'high', ref: 0.7 }).value), ['good', 'bad', '', '']);
  assert.deepEqual([50, 70].map((h) => tendenciaDelMes(h * 60, null, { better: 'low', ref: 3600 }).value), ['good', 'bad']);
  assert.equal(tendenciaDelMes(120, 100, { ref: 90 }).value, '');
});

test('la media del MTTR frente a su umbral: verde por debajo, roja por encima y justo en él sin color', () => {
  const mttr = { better: 'low', target: MTTR_OBJETIVO };
  assert.deepEqual([tendenciaDelMes(3600, 3000, mttr), tendenciaDelMes(4800, 5400, mttr), tendenciaDelMes(3600, null, mttr), tendenciaDelMes(MTTR_OBJETIVO, 4200, mttr), tendenciaDelMes(null, 3000, mttr)], [{ dir: 'up', cls: 'bad', value: 'good' }, { dir: 'down', cls: 'good', value: 'bad' }, { dir: null, cls: '', value: 'good' }, { dir: 'down', cls: 'good', value: '' }, { dir: null, cls: '', value: '' }]);
});
