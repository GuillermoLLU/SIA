import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cifrasDeIa, tipoDeIa } from '../ayudantes-ia.js';
import { IA_CON_FALLO, IA_OK, IA_SIN_REVISAR, SIN_IA } from '../constantes-ia.js';
import { MARCAS_DE_SEIS } from './constantes.js';

test('cómo sale una incidencia según sus marcas de IA: sin marca de IA, sin IA; el fallo pesa más que la revisión OK; sin revisión, sin revisar', () => {
  assert.deepEqual([0, 1 | 512, 2048, 32, 2048 | 4096, 2048 | 4096 | 64, 8192].map(tipoDeIa), [SIN_IA, SIN_IA, IA_SIN_REVISAR, IA_SIN_REVISAR, IA_OK, IA_CON_FALLO, IA_CON_FALLO]);
});

test('las cifras de IA de una lista: con IA, resueltas por la IA, revisadas OK, con fallo y sin revisar; quién la usa de quién tiene incidencias', () => {
  assert.deepEqual(cifrasDeIa([1, 2, 3, 4, 5, 6], MARCAS_DE_SEIS), { n: 6, ia: 4, solved: 1, ok: 1, fail: 1, unrev: 2, users: 2, people: 3, share: 4 / 6, okShare: 0.25, failShare: 0.25, unrevShare: 0.5 });
});

test('sin incidencias con IA, los repartos no tienen dato; sin ninguna, tampoco la parte con IA', () => {
  assert.deepEqual([cifrasDeIa([4, 6], MARCAS_DE_SEIS).share, cifrasDeIa([4, 6], MARCAS_DE_SEIS).okShare, cifrasDeIa([], MARCAS_DE_SEIS).share], [0, null, null]);
});
