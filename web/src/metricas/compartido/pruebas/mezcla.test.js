import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mezclaComparada, tablaDeLados } from '../ayudantes-mezcla.js';
import { herramientasDeMezcla } from './ayudantes-mezcla.js';
import { DEFINICION_DE_LA_MEZCLA, SIN_BLOQUE } from './constantes-mezcla.js';
import { MEZCLA_DE_EMPRESAS, MEZCLA_POR_PERSONA, MEZCLA_SIN_BLOQUE, TABLA_DE_LADOS } from './constantes-salidas-mezcla.js';

test('lo que tiene cada lado: cuántas y qué parte de lo suyo, con su barra, en bloques, el total arriba y sin el filtro de sus filas', () => {
  const t = herramientasDeMezcla(false);
  assert.deepEqual([mezclaComparada(t, DEFINICION_DE_LA_MEZCLA, [0, 1, 2, 3, 4, 5]), t.anchos], [MEZCLA_DE_EMPRESAS, [',pr:1,']]);
});

test('con personas: la empresa, la media por persona de su equipo; y filas sin bloque, con otro total', () => {
  assert.deepEqual([mezclaComparada(herramientasDeMezcla(true), DEFINICION_DE_LA_MEZCLA, [0, 1, 2, 3, 4, 5]), mezclaComparada(herramientasDeMezcla(false), SIN_BLOQUE, [], 'Incidencias')], [MEZCLA_POR_PERSONA, MEZCLA_SIN_BLOQUE]);
});

test('la tabla de dos lados: su clase, sus atributos por fila y el total al final', () => {
  assert.equal(tablaDeLados(herramientasDeMezcla(false), { cls: 'mt-propia', cols: '<th>c</th>', blocks: [{ head: 'B', note: 'n', rows: [{ label: 'x', f: 'a:1' }] }], cells: (r) => `<td>${r.label}</td>`, lead: { label: 'Total', cells: '<td>t</td>' }, leadAtEnd: true, rowAttrs: (r) => `data-propio="${r.f}"` }), TABLA_DE_LADOS);
});
