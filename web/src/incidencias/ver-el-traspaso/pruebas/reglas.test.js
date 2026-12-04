import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dondeVa } from '../ayudantes-reglas.js';
import { CAJA, VENTANA } from './constantes.js';

test('va encima del icono, centrada, cuando cabe', () => {
  assert.deepEqual(dondeVa({ top: 300, bottom: 316, left: 500, width: 16 }, CAJA, VENTANA), { top: 232, left: 408 });
});

test('cabe justo con su margen arriba: va encima; un píxel menos, va debajo', () => {
  assert.deepEqual([dondeVa({ top: 76, bottom: 92, left: 500, width: 16 }, CAJA, VENTANA).top, dondeVa({ top: 75, bottom: 91, left: 500, width: 16 }, CAJA, VENTANA).top], [8, 99]);
});

test('si la fila está arriba del todo, va debajo', () => {
  assert.deepEqual(dondeVa({ top: 40, bottom: 56, left: 500, width: 16 }, CAJA, VENTANA), { top: 64, left: 408 });
});

test('no se sale por los lados de la ventana, con su margen', () => {
  assert.deepEqual([dondeVa({ top: 300, bottom: 316, left: 20, width: 16 }, CAJA, VENTANA).left, dondeVa({ top: 300, bottom: 316, left: 980, width: 16 }, CAJA, VENTANA).left], [8, 792]);
});

test('en una ventana más estrecha que la caja, se queda en el margen izquierdo', () => {
  assert.equal(dondeVa({ top: 300, bottom: 316, left: 50, width: 16 }, CAJA, { width: 150 }).left, 8);
});
