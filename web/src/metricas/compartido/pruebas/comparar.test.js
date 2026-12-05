import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tablaDeComparar } from '../ayudantes-comparar.js';
import { MINIMO_PARA_MEJOR } from '../constantes-reglas.js';
import { dosLados, fila, marcado, separaciones } from './ayudantes-comparar.js';
import { AVISO, COLUMNAS_ENTERAS, FILAS_EN_BLOQUE, FILAS_SUELTAS, GRUPOS, MODELO_A_B, MODELO_DE_EMPRESAS, PARTE, TRES_PARTES, UNA_FILA } from './constantes-comparar.js';
import { COMPARAR_EN_BLOQUES, COMPARAR_SIN_BLOQUES } from './constantes-salidas-comparar.js';

test('se marca el lado que va mejor, si los dos tienen bastantes y no se ven iguales', () => {
  assert.deepEqual([
    marcado(PARTE, dosLados(0.5, 0.4)), marcado(PARTE, dosLados(0.4, 0.5)), marcado(['', PARTE[1], PARTE[2], 'low', '', PARTE[5]], dosLados(0.4, 0.5)),
    marcado(PARTE, dosLados(0.501, 0.499)), marcado(PARTE, dosLados(0.5, 0.4, MINIMO_PARA_MEJOR - 1)), marcado(PARTE, dosLados(0.5, 0.4, MINIMO_PARA_MEJOR)),
    marcado(PARTE, [{ v: null, n: 20 }, { v: 0.4, n: 20 }]), marcado(['', PARTE[1], PARTE[2], null], dosLados(0.5, 0.4)),
  ], [0, 1, 0, -1, -1, 0, -1, -1]);
});

test('en ocre, el más alto de un aviso; sin cuántas cuentan, lo resuelto de cada lado', () => {
  assert.deepEqual([marcado(AVISO, [{ v: 0.3, resolved: 20 }, { v: 0.1, resolved: 20 }], 'mt-warn'), marcado(AVISO, [{ v: 0.3, resolved: 20 }, { v: 0.1, resolved: 1 }], 'mt-warn')], [0, -1]);
});

test('la tabla: leyenda, dos columnas por dato, grupos y bloques con el título a la izquierda', () => {
  const html = tablaDeComparar(MODELO_DE_EMPRESAS, 'Corte', [PARTE, ['Incidencias', (x) => x.n, String]],
    [{ head: 'Prioridad', note: 'por su prioridad', rows: [fila('Alta', 0.6, 0.4), { ...fila('Baja', 0.2, 0.2), cls: 'mt-propia' }] }, { ...fila('Todo', 0.5, 0.3), cls: 'mt-tot' }], undefined, [['Cómo sale', 1], ['Volumen', 1]]);
  assert.match(html, /<span><i class="mt-c0"><\/i>Indra<\/span><span><i class="mt-c1"><\/i>T-Systems<\/span>/);
  assert.match(html, /<th colspan="2"><\/th><th colspan="2">Cómo sale<\/th><th colspan="2">Volumen<\/th>/);
  assert.match(html, /<th class="mt-gl" rowspan="2">Prioridad<small>por su prioridad<\/small><\/th>/);
  assert.equal((html.match(/mt-better/g) || []).length, 2);
  assert.match(html, /<tr class="mt-tot" ><td class="mt-r" colspan="2"/);
  assert.equal((html.match(/<td class="mt-num/g) || []).length, 3 * 2 * 2);
  assert.deepEqual([(html.match(/<td class="mt-r" colspan="2"/g) || []).length, /<tr class="mt-propia " >/.test(html)], [1, true]);
});

test('sin grupos, cada dato con su línea continua; con grupos, discontinua dentro del grupo', () => {
  assert.deepEqual([separaciones(tablaDeComparar(MODELO_A_B, '', TRES_PARTES, UNA_FILA)), separaciones(tablaDeComparar(MODELO_A_B, '', TRES_PARTES, UNA_FILA, undefined, [['A', 2], ['B', 1]]))],
    [['mt-gsep', 'mt-gsep', 'mt-gsep'], ['mt-gsep', 'mt-msep', 'mt-gsep']]);
});

test('comparando con personas, los nombres de cada lado: la empresa, la media de su equipo', () => {
  assert.match(tablaDeComparar({ perHead: () => true, NAMES: () => ['Indra', 'Ana'], S: { sides: [{ company: 0 }, { people: new Set([1]) }] } }, '', [PARTE], UNA_FILA), /Media de Indra<\/span><span><i class="mt-c1"><\/i>Ana<\/span>/);
});

test('la tabla entera, en bloques con grupos y sin ellos: lo que se ve igual no se marca aunque el valor de cada lado lleve su propio contexto', () => {
  assert.deepEqual([tablaDeComparar(MODELO_DE_EMPRESAS, 'Corte', COLUMNAS_ENTERAS, FILAS_EN_BLOQUE, undefined, GRUPOS), tablaDeComparar(MODELO_A_B, 'Fila', COLUMNAS_ENTERAS, FILAS_SUELTAS)],
    [COMPARAR_EN_BLOQUES, COMPARAR_SIN_BLOQUES]);
});
