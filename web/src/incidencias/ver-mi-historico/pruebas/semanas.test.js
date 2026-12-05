import { test } from 'node:test';
import assert from 'node:assert/strict';
import { semanasHtml } from '../ayudantes-vista.js';
import { semanasDe } from './ayudantes-puras.js';
import { SEMANAS } from './constantes.js';

test('una fila por semana, con su día, sus barras, su total y su explicación al pasar el ratón', () => {
  assert.deepEqual(semanasDe(semanasHtml(SEMANAS)), [
    ['Semana del 05/10: 2 (SGA 2, SISU 0)', '5/10', '20%', '0%', '2'],
    ['Semana del 12/10: 10 (SGA 6, SISU 4)', '12/10', '60%', '40%', '10'],
  ]);
});

test('la gráfica dice cuántas semanas enseña; sin semanas, ninguna fila', () => {
  assert.match(semanasHtml(SEMANAS), /^<div class="iss-weeks" role="img" aria-label="Incidencias cogidas por semana, últimas 2 semanas">/);
  assert.deepEqual([semanasDe(semanasHtml([])), /últimas 0 semanas/.test(semanasHtml([]))], [[], true]);
});

test('una semana sin nada cogido no pone número a su derecha', () => {
  assert.deepEqual(semanasDe(semanasHtml([{ week: '2026-10-05', sga: 0, sisu: 0 }]))[0].slice(4), ['']);
});

test('lo que viene del bridge se escapa en la explicación y en el total', () => {
  const [fila] = semanasDe(semanasHtml([{ week: '2026-10-<b>', sga: '<i>', sisu: '"' }]));
  assert.deepEqual([fila[0], fila[4]], ['Semana del &lt;b&gt;/10: &lt;i&gt;&quot; (SGA &lt;i&gt;, SISU &quot;)', '&lt;i&gt;&quot;']);
});
