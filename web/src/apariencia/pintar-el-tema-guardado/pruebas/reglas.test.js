import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coloresCompletos, leerColores } from '../ayudantes.js';
import { COMPLETOS } from './constantes.js';

test('los colores guardados; sin copia, vacía o estropeada, ninguno', () => {
  assert.deepEqual([leerColores('{"bg":"#000000"}'), leerColores(null), leerColores(''), leerColores('{roto'), leerColores('null')], [{ bg: '#000000' }, null, null, null, null]);
});

test('una copia vale si trae los doce colores como texto; vacía, sin alguno, con uno que no es texto o que no es un objeto, no', () => {
  assert.deepEqual([coloresCompletos(COMPLETOS), coloresCompletos({}), coloresCompletos({ ...COMPLETOS, series2: undefined }), coloresCompletos({ ...COMPLETOS, bg: 5 }), coloresCompletos(5), coloresCompletos(null), coloresCompletos('#000000'), coloresCompletos([])],
    [true, false, false, false, false, false, false, false]);
});
