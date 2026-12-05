import { test } from 'node:test';
import assert from 'node:assert/strict';
import { horasDe, idmttr, mttrDe } from '../ayudantes-mttr.js';
import { MODELO_DEL_MTTR } from './constantes.js';

test('las horas de una incidencia: resuelta, hasta su resolución; abierta, hasta la última carga; cancelada sin resolver, sin dato', () => {
  assert.deepEqual([0, 1, 2, 3].map((i) => horasDe(MODELO_DEL_MTTR, i)), [100, 400, 700, null]);
  assert.equal(horasDe({ OPEN: [0], C: { rep: [0], res: [0] } }, 0), 0);
});

test('el MTTR de unas incidencias: la media de sus horas, sin las que no cuentan; sin ninguna, sin dato', () => {
  assert.deepEqual([mttrDe(MODELO_DEL_MTTR, [0, 1, 2, 3]), mttrDe(MODELO_DEL_MTTR, [])], [{ mttr: 400, n: 3 }, { mttr: null, n: 0 }]);
});

test('el IDMTTR de una incidencia: (sus horas − MTTR) / nº; sin sus horas o sin MTTR, sin dato', () => {
  const base = mttrDe(MODELO_DEL_MTTR, [0, 1, 2, 3]);
  assert.deepEqual([idmttr(700, base), idmttr(100, base), idmttr(400, base), idmttr(null, base), idmttr(10, mttrDe(MODELO_DEL_MTTR, []))], [100, -100, 0, null, null]);
});
