import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fichaDe } from '../ficha-de-skill.js';
import { FICHA, FICHAS } from './constantes-ficha-de-skill.js';

for (const [texto, ficha] of [['', FICHA], ...FICHAS]) {
  test(`la ficha que da una cabecera: ${JSON.stringify(texto)}`, () => {
    assert.deepEqual(fichaDe('nueva', texto), ficha);
  });
}
