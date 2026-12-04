import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstLine } from '../ayudantes-worklog.js';
import { worklogHtml } from '../worklog.js';
import { tarjetas } from './ayudantes-puras.js';
import { AHORA, NOTAS } from './constantes.js';

test('las notas de Remedy en tarjetas, de la más reciente a la más antigua: solo la primera abierta, con quién, la primera línea, cuándo y el texto, escapados', () => {
  assert.deepEqual(tarjetas(worklogHtml(NOTAS, AHORA)), [
    [true, 'LUIS', 'Sin respuesta', 'HOY 09:10', 'Sin respuesta'],
    [false, 'ANA &lt;L&gt;', 'Llamada &lt;al&gt; centro', '06/10 14:40', 'Llamada &lt;al&gt; centro\nsegunda'],
  ]);
});

test('una sola nota va abierta; una nota sin texto, con su tarjeta vacía', () => {
  assert.deepEqual(tarjetas(worklogHtml([{ at: '2026-10-06 14:40', who: 'X', text: '' }], AHORA)), [[true, 'X', '', '06/10 14:40', '']]);
});

test('sin notas, lo dice; sin la columna en la foto (ausente o nula), pide un CSV nuevo', () => {
  assert.deepEqual([worklogHtml([], AHORA), worklogHtml(undefined, AHORA), worklogHtml(null, AHORA)], [
    '<p class="iss-empty">Sin notas de trabajo en Remedy.</p>',
    '<p class="iss-empty">La foto cargada no trae las notas de Remedy: carga un CSV nuevo de la consulta.</p>',
    '<p class="iss-empty">La foto cargada no trae las notas de Remedy: carga un CSV nuevo de la consulta.</p>',
  ]);
});

test('la primera línea de una nota, sin espacios a los lados', () => {
  assert.deepEqual([firstLine('  una línea corta  '), firstLine('primera\nsegunda'), firstLine('\n  segunda tras una vacía')], ['una línea corta', 'primera', 'segunda tras una vacía']);
});

test('la primera línea vacía o solo con espacios queda vacía; un número, como texto', () => {
  assert.deepEqual([firstLine(''), firstLine('   '), firstLine(12345)], ['', '', '12345']);
});

test('hasta 90 caracteres va entera; desde 91 se recorta a 90 con «…»', () => {
  assert.deepEqual([firstLine('x'.repeat(89)), firstLine('x'.repeat(90)), firstLine('x'.repeat(91)), firstLine('x'.repeat(5000))], ['x'.repeat(89), 'x'.repeat(90), `${'x'.repeat(90)}…`, `${'x'.repeat(90)}…`]);
});
