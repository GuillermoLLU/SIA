import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuandoFrenteA } from '../ayudantes-fechas.js';
import { AHORA } from './constantes.js';

test('cuándo frente a hoy: HOY y la hora si es de hoy; si no, día/mes, con el año si es otro; una fecha que no vale, una raya', () => {
  assert.deepEqual([
    cuandoFrenteA('2026-12-03 09:05', AHORA),
    cuandoFrenteA('2026-12-02 23:59', AHORA),
    cuandoFrenteA('2025-01-07 08:00', AHORA),
    cuandoFrenteA('2026-12-03T08:01:00', AHORA),
    cuandoFrenteA('nunca', AHORA),
  ], ['HOY 09:05', '02/12 23:59', '07/01/2025 08:00', 'HOY 08:01', '—']);
});
