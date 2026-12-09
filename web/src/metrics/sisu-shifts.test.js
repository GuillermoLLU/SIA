import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shiftOf } from './sisu-shifts.js';

// el minuto 0, lunes 5 de enero de 2026 a las 00:00 (el reloj del modelo: [día de la semana, 0 = lunes; hora])
const BASE = Date.UTC(2026, 0, 5), H = 60, D = 1440;
const clock = (min) => { const d = new Date(BASE + min * 6e4); return [(d.getUTCDay() + 6) % 7, d.getUTCHours()]; };
const model = (rows = []) => ({ clock, OPEN: rows.map((r) => r.open || 0), C: { rep: rows.map((r) => r.rep), ip: rows.map((r) => r.ip ?? -1), res: rows.map((r) => r.res ?? -1), as: rows.map((r) => r.as ?? 1) } });

test('el turno que recibe lo que entra: mañana de 7 a 14, tarde de 14 a 22; fuera de turno, el siguiente (el fin de semana, el lunes)', () => {
  const m = model(), at = (day, h, min = 0) => shiftOf(m, day * D + h * H + min);
  assert.deepEqual(at(0, 9), { day: 0, k: 0, out: false });        // lunes a las 9: la mañana
  assert.deepEqual(at(0, 14, 30), { day: 0, k: 1, out: false });   // de 14 a 15 se solapan: la tarde
  assert.deepEqual(at(0, 21, 59), { day: 0, k: 1, out: false });
  assert.deepEqual(at(0, 22), { day: 1, k: 0, out: true });        // de noche: la mañana del martes
  assert.deepEqual(at(1, 3), { day: 1, k: 0, out: true });         // de madrugada: la mañana de ese día
  assert.deepEqual(at(4, 23), { day: 7, k: 0, out: true });        // el viernes por la noche: el lunes
  assert.deepEqual(at(5, 12), { day: 7, k: 0, out: true });        // el sábado: el lunes
  assert.deepEqual(at(6, 20), { day: 7, k: 0, out: true });        // el domingo: el lunes
});
