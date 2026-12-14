import { test } from 'node:test';
import assert from 'node:assert/strict';
import { limpia, sugerenciaDe } from '../ayudantes-respuesta.js';
import { CATEGORIAS } from './constantes.js';

test('el nombre, sin adornos alrededor y en mayúsculas', () => {
  assert.deepEqual(['**BBDD**', '"bbdd".', ' `POS. ALMACENAMIENTO`: ', '- BBDD', 'BBDD'].map(limpia), ['BBDD', 'BBDD', 'POS. ALMACENAMIENTO', 'BBDD', 'BBDD']);
});

for (const [respuesta, sugerencia] of [
  ['BBDD\nSe cayó la base.', { category: 'BBDD', reason: 'Se cayó la base.' }],
  ['\n  **pos. almacenamiento**  \n\nHay que crear posiciones.\nEn MSR.', { category: 'POS. ALMACENAMIENTO', reason: 'Hay que crear posiciones. En MSR.' }],
  ['BBDD', { category: 'BBDD', reason: '' }],
  ['BBDD\n   \n  Se cae la base.  ', { category: 'BBDD', reason: 'Se cae la base.' }],
  [`BBDD\n${'x'.repeat(301)}`, { category: 'BBDD', reason: 'x'.repeat(300) }],
  ['NINGUNA\nFaltan datos.', { category: null, reason: 'La IA no ve una categoría clara con lo que hay.' }],
  ['NO ANALIZADA\nNo hay logs.', { category: null, reason: 'La IA no ve una categoría clara con lo que hay.' }],
  ['La categoría es BBDD', { category: null, reason: 'La IA no ve una categoría clara con lo que hay.' }],
  ['', { category: null, reason: 'La IA no ve una categoría clara con lo que hay.' }],
]) {
  test(`«${respuesta.slice(0, 40)}» → ${sugerencia.category}`, () => assert.deepEqual(sugerenciaDe(respuesta, CATEGORIAS), sugerencia));
}

test('con una lista vacía no hay nada que proponer', () => assert.equal(sugerenciaDe('BBDD', []).category, null));
