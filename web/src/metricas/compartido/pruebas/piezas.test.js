import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ensanchar } from '../ayudantes-ancho.js';
import { sinClave } from '../ayudantes-claves.js';
import { parte } from '../ayudantes-parte.js';
import { tabla } from '../ayudantes-tablas.js';
import { modeloQueEnsancha } from './ayudantes.js';
import { COLUMNAS_DE_LA_TABLA, FILTROS_PARA_ENSANCHAR, GRUPOS_DE_LA_TABLA } from './constantes.js';

test('sin clave: solo el valor 0 de una dimensión', () => {
  assert.deepEqual([sinClave(0), sinClave(1), sinClave(-1)], [true, false, false]);
});

test('ensanchar: lo que se mira sin el filtro de las dimensiones de unos filtros, cada dimensión una vez; los vacíos no cuentan', () => {
  const m = modeloQueEnsancha();
  assert.deepEqual([ensanchar(m, [1, 2, 3], FILTROS_PARA_ENSANCHAR), m.pedidas], [[2, 3], [['pr', 'mo']]]);
});

test('la parte de unas filas que cumple algo; sin filas, 0', () => {
  assert.deepEqual([parte([1, 2, 3, 4], (i) => i > 1), parte([], () => true)], [0.75, 0]);
});

test('la tabla: su primera columna, las cabeceras con su ayuda y, con grupos, una fila de grupos y las columnas igual de anchas', () => {
  assert.deepEqual([tabla('Turno', COLUMNAS_DE_LA_TABLA, '<tr><td>x</td></tr>'), tabla('Mes', COLUMNAS_DE_LA_TABLA, '', GRUPOS_DE_LA_TABLA)], [
    '<div class="mt-tablewrap"><table ><thead><tr><th>Turno</th><th class="mt-num" data-tip="cuántas">Incidencias</th><th class="mt-num" >MTTR</th></tr></thead><tbody><tr><td>x</td></tr></tbody></table></div>',
    '<div class="mt-tablewrap"><table class="mt-fixed"><colgroup><col class="mt-first"><col class="mt-gsep"><col class="mt-gsep"><col></colgroup><thead><tr class="mt-cgrp"><th></th><th colspan="1">Volumen</th><th colspan="2">Tiempos</th></tr><tr><th>Mes</th><th class="mt-num" data-tip="cuántas">Incidencias</th><th class="mt-num" >MTTR</th></tr></thead><tbody></tbody></table></div>']);
});
