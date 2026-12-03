import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuando, cuandoFrenteA, hace } from '../ayudantes-fechas.js';
import { minutosAntes } from './ayudantes-puras.js';
import { AHORA } from './constantes.js';

test('cuándo: día/mes y hora de una fecha de Remedy, o una raya sin fecha', () => {
  assert.deepEqual([cuando('2026-10-04 11:44'), cuando('')], ['04/10 11:44', '—']);
});

test('hace: en minutos hasta la hora, en horas hasta el día y en días después; lo que aún no ha pasado, cero minutos', () => {
  assert.deepEqual([0, 59, 60, 90, 1439, 1440, 3000, -30].map((m) => hace(minutosAntes(AHORA, m), AHORA)), ['0 min', '59 min', '1 h', '2 h', '24 h', '1 d', '2 d', '0 min']);
});

test('cuándo frente a hoy: HOY y la hora si es de hoy; si no, día/mes, con el año si es otro; una fecha que no vale, una raya', () => {
  assert.deepEqual([
    cuandoFrenteA('2026-12-03 09:05', AHORA),
    cuandoFrenteA('2026-12-02 23:59', AHORA),
    cuandoFrenteA('2025-01-07 08:00', AHORA),
    cuandoFrenteA('2026-12-03T08:01:00', AHORA),
    cuandoFrenteA('nunca', AHORA),
  ], ['HOY 09:05', '02/12 23:59', '07/01/2025 08:00', 'HOY 08:01', '—']);
});
