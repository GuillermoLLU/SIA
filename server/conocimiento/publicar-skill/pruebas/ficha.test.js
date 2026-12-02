import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fichaDe } from '../ayudantes-ficha.js';
import { FICHA, FICHAS } from './constantes.js';

for (const [texto, ficha] of [['', FICHA], ...FICHAS]) {
  test(`la ficha que da una cabecera: ${JSON.stringify(texto)}`, () => {
    assert.deepEqual(fichaDe('nueva', texto), ficha);
  });
}
