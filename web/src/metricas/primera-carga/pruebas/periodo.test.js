import { test } from 'node:test';
import assert from 'node:assert/strict';
import { modeloDelCalendario } from '../ayudantes-calendario.js';
import { periodSummary, pickDay, pickMonth, shiftYear, sideDay, wholeMonth } from '../ayudantes-periodo.js';
import { AHORA } from './constantes.js';

test('el resumen del periodo: sus fechas y cuántos días, en singular si es uno', () => {
  const m = modeloDelCalendario(AHORA);
  assert.equal(periodSummary(m), '01/01/2025 – 15/03/2026 · 439 días');
  m.setPeriod(3261600, 3263040);
  assert.equal(periodSummary(m), '15/03/2026 – 15/03/2026 · 1 día');
  m.setPeriod(3260160, 3263040);
  assert.equal(periodSummary(m), '14/03/2026 – 15/03/2026 · 2 días');
});

test('el día de cada extremo: el primero y el último incluido', () => {
  const m = modeloDelCalendario(AHORA);
  assert.deepEqual([sideDay(m, 'from'), sideDay(m, 'to')], [2630880, 3261600]);
});

test('un mes en «Desde» empieza el día 1; si el fin queda antes, pasa al fin de ese mes', () => {
  const m = modeloDelCalendario(AHORA);
  assert.deepEqual(pickMonth(m, 'from', 73), [3201120, 3263040]);
  m.setPeriod(3156480, 3201120);
  assert.deepEqual(pickMonth(m, 'from', 73), [3201120, 3241440]);
  m.setPeriod(3156480, 3201121);
  assert.deepEqual(pickMonth(m, 'from', 73), [3201120, 3201121]);
});

test('un mes en «Hasta» acaba su último día; si el principio queda después, pasa al principio de ese mes', () => {
  const m = modeloDelCalendario(AHORA);
  assert.deepEqual(pickMonth(m, 'to', 72), [2630880, 3201120]);
  m.setPeriod(3201120, 3263040);
  assert.deepEqual(pickMonth(m, 'to', 72), [3156480, 3201120]);
  m.setPeriod(3201119, 3263040);
  assert.deepEqual(pickMonth(m, 'to', 72), [3201119, 3201120]);
});

test('un mes entero va de su día 1 a su último día, sin pasar de hoy', () => {
  const m = modeloDelCalendario(AHORA);
  assert.deepEqual([wholeMonth(m, 73), wholeMonth(m, 74)], [[3201120, 3241440], [3241440, 3263040]]);
});

test('un día en «Desde» empieza ahí; si el fin queda antes o en ese día, pasa al fin de su mes', () => {
  const m = modeloDelCalendario(AHORA);
  assert.deepEqual(pickDay(m, 'from', 3201120), [3201120, 3263040]);
  m.setPeriod(3156480, 3202560);
  assert.deepEqual(pickDay(m, 'from', 3202560), [3202560, 3241440]);
  assert.deepEqual(pickDay(m, 'from', 3201120), [3201120, 3202560]);
});

test('un día en «Hasta» acaba ese día; si el principio queda después, pasa al principio de su mes', () => {
  const m = modeloDelCalendario(AHORA);
  assert.deepEqual(pickDay(m, 'to', 3201120), [2630880, 3202560]);
  m.setPeriod(3202560, 3263040);
  assert.deepEqual(pickDay(m, 'to', 3202560), [3202560, 3204000]);
  assert.deepEqual(pickDay(m, 'to', 3201120), [3201120, 3202560]);
});

test('cambiar de año no sale de los meses que hay', () => {
  const m = modeloDelCalendario(AHORA);
  assert.deepEqual([shiftYear(m, 50, -1), shiftYear(m, 62, 1), shiftYear(m, 70, 1), shiftYear(m, 5, -1)], [38, 74, 74, 0]);
});
