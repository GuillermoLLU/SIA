import { test } from 'node:test';
import assert from 'node:assert/strict';
import { etiquetaDelBoton, modoDe } from '../ayudantes.js';

test('el botón dice a qué tema lleva, y el modo de cada tema', () => {
  assert.deepEqual([etiquetaDelBoton({ dark: true }), etiquetaDelBoton({}), modoDe({ dark: true }), modoDe({ dark: false })], ['Modo claro', 'Modo oscuro', 'dark', 'light']);
});
