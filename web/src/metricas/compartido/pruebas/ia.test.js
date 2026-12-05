import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tipoDeIa } from '../ayudantes-ia.js';
import { IA_CON_FALLO, IA_OK, IA_SIN_REVISAR, SIN_IA } from '../constantes-ia.js';

test('cómo sale una incidencia según sus marcas de IA: sin marca de IA, sin IA; el fallo pesa más que la revisión OK; sin revisión, sin revisar', () => {
  assert.deepEqual([0, 1 | 512, 2048, 32, 2048 | 4096, 2048 | 4096 | 64, 8192].map(tipoDeIa), [SIN_IA, SIN_IA, IA_SIN_REVISAR, IA_SIN_REVISAR, IA_OK, IA_CON_FALLO, IA_CON_FALLO]);
});
