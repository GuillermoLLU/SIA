import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerColores } from '../ayudantes.js';

test('los colores guardados; sin copia, vacía o estropeada, ninguno', () => {
  assert.deepEqual([leerColores('{"bg":"#000000"}'), leerColores(null), leerColores(''), leerColores('{roto'), leerColores('null')], [{ bg: '#000000' }, null, null, null, null]);
});
