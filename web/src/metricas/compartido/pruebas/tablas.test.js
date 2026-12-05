import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cabeceraDeBloque, filasPorMes } from '../ayudantes-tablas.js';
import { tono } from '../ayudantes-tono.js';
import { herramientasDeMeses } from './ayudantes-tablas.js';

test('el título de un bloque abarca sus filas; la nota, escapada, debajo', () => {
  assert.equal(cabeceraDeBloque('Prioridad', '', 3), '<th class="mt-gl" rowspan="3">Prioridad</th>');
  assert.equal(cabeceraDeBloque('A & B', 'por <su> prioridad', 1), '<th class="mt-gl" rowspan="1">A &amp; B<small>por &lt;su&gt; prioridad</small></th>');
});

test('el tono de una celda: 0 sin valor, el máximo 100 y en proporción lo de en medio', () => {
  assert.deepEqual([tono(0, 10), tono(10, 10), tono(5, 10), tono(1, 4)], [0, 100, 53, 30]);
});

test('una fila por mes, con lo de ese mes, su filtro y su foco; el nombre en td o en th', () => {
  const t = herramientasDeMeses();
  assert.equal(filasPorMes(t, [0, 1, 2], (l) => `<td>${l.join(',')}</td>`, 'td', false),
    '<tr class="mt-clk foco-month:1" data-f="month:1"><td>ene</td><td>0,1</td></tr><tr class="mt-clk foco-month:2" data-f="month:2"><td>feb</td><td></td></tr><tr class="mt-clk foco-month:3" data-f="month:3"><td>mar*</td><td>2</td></tr>');
  assert.equal(filasPorMes(t, [2], () => '', 'th', false), '<tr class="mt-clk foco-month:1" data-f="month:1"><th class="mt-r">ene</th></tr><tr class="mt-clk foco-month:2" data-f="month:2"><th class="mt-r">feb</th></tr><tr class="mt-clk foco-month:3" data-f="month:3"><th class="mt-r">mar*</th></tr>');
  assert.deepEqual(t.anchos, [['month:0'], ['month:0']]);
});

test('sin los meses vacíos, solo los que tienen algo', () => {
  assert.equal(filasPorMes(herramientasDeMeses(), [2], (l) => `<td>${l.length}</td>`, 'td', true), '<tr class="mt-clk foco-month:3" data-f="month:3"><td>mar*</td><td>1</td></tr>');
});
