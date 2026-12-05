import { test } from 'node:test';
import assert from 'node:assert/strict';
import { modeloDelCalendario } from '../ayudantes-calendario.js';
import { AHORA } from './constantes.js';

test('el calendario va del 1 de enero de 2020 a hoy, incluido, y abre del 1 de enero de 2025 a hoy', () => {
  const m = modeloDelCalendario(AHORA);
  assert.deepEqual([m.BASE, m.MIN_D, m.END_D, m.LASTM, m.S, m.data.meta.start], [1577836800000, 0, 3263040, 74, { d0: 2630880, d1: 3263040 }, 2020]);
});

test('cada mes empieza en su día 1 y cada minuto cae en su mes', () => {
  const m = modeloDelCalendario(AHORA);
  assert.deepEqual([m.minuteOf(0), m.minuteOf(72), m.minuteOf(74), m.monthAt(0), m.monthAt(3241439), m.monthAt(3241440)], [0, 3156480, 3241440, 0, 73, 74]);
});

test('hoy entra entero: a medianoche y al último milisegundo, el mismo fin; al día siguiente, uno más', () => {
  assert.deepEqual([modeloDelCalendario(new Date('2026-03-15T00:00:00Z')).END_D, modeloDelCalendario(new Date('2026-03-15T23:59:59.999Z')).END_D, modeloDelCalendario(new Date('2026-03-16T00:00:00Z')).END_D], [3263040, 3263040, 3264480]);
});

test('el periodo no sale de lo que hay ni queda vacío', () => {
  const m = modeloDelCalendario(AHORA);
  m.setPeriod(3201120, 3203000);
  assert.deepEqual(m.S, { d0: 3201120, d1: 3203000 });
  m.setPeriod(-100, 9999999);
  assert.deepEqual(m.S, { d0: 0, d1: 3263040 });
  m.setPeriod(3263040, 3263040);
  assert.deepEqual(m.S, { d0: 3261600, d1: 3263040 });
  m.setPeriod(3201120, 3201120);
  assert.deepEqual(m.S, { d0: 3201120, d1: 3202560 });
});

test('el último día de un mes, el último mes que se puede elegir es ese, no el siguiente', () => {
  assert.deepEqual([modeloDelCalendario(new Date('2026-03-31T12:00:00Z')).LASTM, modeloDelCalendario(new Date('2026-04-01T12:00:00Z')).LASTM], [74, 75]);
});
