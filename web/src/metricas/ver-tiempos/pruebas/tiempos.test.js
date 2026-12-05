import { test } from 'node:test';
import assert from 'node:assert/strict';
import { laSabana, pintar } from './ayudantes.js';
import { COLUMNAS, CUATRO, CUATRO_CERRADAS, DIECISIETE, DIECISIETE_MODULOS, EMPATES, NINGUNA, SIN_PROBLEMAS } from './constantes.js';
import { SALIDA_ABIERTAS, SALIDA_COMPARANDO, SALIDA_COMPARANDO_ABIERTAS, SALIDA_CON_RESTO, SALIDA_NADA, SALIDA_NADA_ABIERTO, SALIDA_POR_CENTRO, SALIDA_POR_CENTRO_ABIERTAS, SALIDA_RESUELTAS, SALIDA_SIN_CLASIFICAR, SALIDA_SIN_ESCALADAS, SALIDA_SIN_JIRA, SALIDA_SIN_PROBLEMAS, SALIDA_SIN_TIEMPOS_DE_JIRA, SALIDA_TODO_A_CERO } from './constantes-salidas.js';

test('Análisis tiempos del periodo: en qué se va el tiempo, por módulo y los problemas comunes, de lo resuelto', () => {
  const { m, html } = pintar({ elegido: ['mo:1', 'pc:2'] });
  assert.equal(html, SALIDA_RESUELTAS);
  assert.deepEqual(m.pasos, ['hoy - -', 'filas mo']);
});

test('abiertas ahora: lo que llevan hasta la última carga las que siguen abiertas, en cada tramo', () => {
  const { m, html } = pintar({}, { timesNow: true });
  assert.equal(html, SALIDA_ABIERTAS);
  assert.deepEqual(m.pasos, ['hoy - -', 'hoy - -', 'hoy - -', 'hoy false mo', 'hoy - -']);
});

test('comparando: una fila por lado en cada barra; el desglose y los problemas, del primero que se ve', () => {
  assert.deepEqual([pintar({ comparando: true }).html, pintar({ comparando: true }, { timesNow: true }).html], [SALIDA_COMPARANDO, SALIDA_COMPARANDO_ABIERTAS]);
});

test('el desglose por centro, con las mismas columnas; uno que no existe, por módulo', () => {
  assert.deepEqual([pintar({}, { timesBy: 'ce' }).html, pintar({}, { timesNow: true, timesBy: 'ce' }).html, pintar({}, { timesBy: 'xx' }).html], [SALIDA_POR_CENTRO, SALIDA_POR_CENTRO_ABIERTAS, pintar().html]);
});

test('con más de 15 módulos, los 15 con más tiempo y el resto en una fila', () => {
  assert.equal(pintar({ columnas: DIECISIETE_MODULOS, abiertas: NINGUNA, filas: DIECISIETE, lado: NINGUNA }).html, SALIDA_CON_RESTO);
});

test('sin nada que mirar: las barras sin datos y el desglose y los problemas lo dicen, resuelto o abierto', () => {
  assert.deepEqual([pintar({ filas: [] }).html, pintar({ filas: [] }, { timesNow: true }).html], [SALIDA_NADA, SALIDA_NADA_ABIERTO]);
});

test('las escaladas sin barra: sin Jira traído, lo dice; con escaladas fuera, que no tienen sus tres tiempos; sin ninguna, sin datos', () => {
  assert.deepEqual([pintar({ jira: false, filas: [0, 2, 13] }).html, pintar({ filas: [0, 2, 13] }).html, pintar({ filas: [0, 13] }).html], [SALIDA_SIN_JIRA, SALIDA_SIN_TIEMPOS_DE_JIRA, SALIDA_SIN_ESCALADAS]);
});

test('al límite: todo a cero minutos, y solo problemas sin clasificar', () => {
  assert.deepEqual([pintar({ filas: [13] }).html, pintar({ columnas: { ...COLUMNAS, pc: COLUMNAS.pc.map(() => 0) } }).html], [SALIDA_TODO_A_CERO, SALIDA_SIN_CLASIFICAR]);
});

test('con unos datos de antes, sin los problemas comunes: lo dice', () => {
  assert.equal(pintar({ columnas: SIN_PROBLEMAS }).html, SALIDA_SIN_PROBLEMAS);
});

test('la sábana que exporta: lo resuelto, del que más tardó al que menos, con su problema y su tiempo de resolución', () => {
  const { m, ui } = pintar();
  assert.deepEqual(ui.timesSheet.list, [1, 2, 3, 4, 5, 14, 0, 13]);
  assert.deepEqual(laSabana(m, ui).map(([nombre, cifra, valores]) => [nombre, cifra, valores.slice(0, 3)]), [
    ['Incidencia', '', ['INC000000000002', 'INC000000000003', 'INC000000000004']], ['Título', '', ['Sin guion', 'Lento', 'D']],
    ['Problema común', '', ['Impresoras', 'Sin clasificar', 'Etiquetas']], ['Módulo', '', ['Módulo 2', 'Módulo 1', 'Módulo 2']], ['Prioridad', '', ['Alta', 'Alta', 'Alta']],
    ['Responsable', '', ['Persona 7', 'Persona 7', 'Persona 7']], ['Centro', '', ['Centro 1', 'Centro 2', 'Centro 2']], ['Tiempo de resolución', 'num', ['2 días 2 h', '8,3 h', '8,3 h']],
  ]);
});

test('la sábana de lo abierto: de la más antigua a la más reciente, con su estado y su antigüedad', () => {
  const { m, ui } = pintar({}, { timesNow: true });
  assert.deepEqual(ui.timesSheet.list, [12, 6, 7, 8, 9, 10]);
  assert.deepEqual(laSabana(m, ui).filter(([nombre]) => ['Estado', 'Antigüedad'].includes(nombre)), [['Estado', '', ['Asignada', 'Asignada', 'Asignada', 'Asignada', 'Asignada', 'Asignada']], ['Antigüedad', 'num', ['4 días 21 h', '3 días 11 h', '2 días 19 h', '2 días 2 h', '1 día 9 h', '17 h']]]);
});

test('con el mismo tiempo total, primero el módulo con más incidencias; con las mismas incidencias, el problema con más tiempo', () => {
  const { html } = pintar({ columnas: EMPATES, abiertas: CUATRO_CERRADAS, filas: CUATRO, lado: CUATRO_CERRADAS });
  assert.deepEqual([[...html.matchAll(/data-f="(mo:\d+)"/g)].map((x) => x[1]), [...html.matchAll(/data-f="(pc:\d+)"/g)].map((x) => x[1])], [['mo:2', 'mo:1', 'mo:3'], ['pc:3', 'pc:1', 'pc:2']]);
});

