import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeLaCarga, esCsv, mensajeDelFallo } from '../ayudantes-reglas.js';
import { CANCELADO } from '../constantes.js';

test('un CSV: acaba en .csv, en mayúsculas o minúsculas, con hasta 200 caracteres y sin barras', () => {
  assert.deepEqual(['consulta.csv', 'CONSULTA.CSV', '.csv', `${'a'.repeat(196)}.csv`].map(esCsv), [true, true, true, true]);
});

test('no es un CSV: otra extensión, sin nombre, más de 200 caracteres o con barras', () => {
  assert.deepEqual(['consulta.txt', 'consulta.csv.txt', '', `${'a'.repeat(197)}.csv`, 'a/b.csv', 'a\\b.csv'].map(esCsv), [false, false, false, false, false, false]);
});

test('el aviso de la carga: las nuevas y las actualizadas, o que no hay nada nuevo', () => {
  assert.deepEqual([avisoDeLaCarga({ inserted: 2, updated: 0 }), avisoDeLaCarga({ inserted: 0, updated: 12345 }), avisoDeLaCarga({ inserted: 0, updated: 0 })],
    ['CSV cargado: 2 nuevas y 0 actualizadas.', 'CSV cargado: 0 nuevas y 12.345 actualizadas.', 'CSV cargado: nada nuevo respecto a lo guardado.']);
});

test('el fallo: cancelado si se cortó la subida; si no, lo que diga el bridge', () => {
  assert.deepEqual([mensajeDelFallo(Object.assign(new Error('x'), { name: 'AbortError' })), mensajeDelFallo(new Error('Ese CSV no tiene filas.'))], [CANCELADO, 'Ese CSV no tiene filas.']);
});
