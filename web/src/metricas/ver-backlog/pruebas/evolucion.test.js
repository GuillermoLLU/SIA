import { test } from 'node:test';
import assert from 'node:assert/strict';
import { backlogDeCadaDia, tendencia } from '../ayudantes-backlog-diario.js';
import { marcasDeTramos, tramosDeDias } from '../ayudantes-tramos.js';
import { anchosDeLasBarras, evolucionDe, pintar } from './ayudantes.js';
import { CANCELADA, DESDE_ENERO, FIN_LEJANO, HERRAMIENTAS_DE_ENERO, LADO_DE_MUCHAS, MUCHAS, PERIODO_CORTO, PERIODO_DE_62_DIAS, PERIODO_DE_63_DIAS, PERIODO_DE_700_DIAS, PERIODO_DE_DOS_DIAS, PERIODO_DE_TRES_DIAS, PERIODO_DE_UN_DIA, PERIODO_LARGO, RESUELTA_AL_EMPEZAR, TODOS_DEL_EQUIPO, TRES_INCIDENCIAS, UN_DIA_ABIERTA, UNA_PERSONA } from './constantes-evolucion.js';
import { EMPRESAS } from './constantes.js';
import * as S from './constantes-salidas.js';

test('los tramos: cada día, semanas de lunes a domingo y meses, con los extremos incompletos', () => {
  assert.deepEqual([tramosDeDias(DESDE_ENERO, 3, 'day', 0), tramosDeDias(DESDE_ENERO, 40, 'week', 0).slice(0, 2), tramosDeDias(DESDE_ENERO, 40, 'week', 0).at(-1), tramosDeDias(DESDE_ENERO, 40, 'month', 0)],
    [[{ from: 0, to: 0 }, { from: 1, to: 1 }, { from: 2, to: 2 }], [{ from: 0, to: 3 }, { from: 4, to: 10 }], { from: 39, to: 39 }, [{ from: 0, to: 30 }, { from: 31, to: 39 }]]);
});

test('las marcas de los tramos: por días, las del eje de días; por semanas, el día y el mes al cambiar; por meses, el mes y el año al cambiar', () => {
  assert.deepEqual([marcasDeTramos(HERRAMIENTAS_DE_ENERO, tramosDeDias(DESDE_ENERO, 3, 'day', 0), 'day'), marcasDeTramos(HERRAMIENTAS_DE_ENERO, tramosDeDias(DESDE_ENERO, 40, 'week', 0), 'week').slice(0, 3),
    marcasDeTramos(HERRAMIENTAS_DE_ENERO, tramosDeDias(DESDE_ENERO, 40, 'month', 0), 'month'), marcasDeTramos(HERRAMIENTAS_DE_ENERO, tramosDeDias(DESDE_ENERO, 200, 'week', 0), 'week').map((x) => x.k), marcasDeTramos(HERRAMIENTAS_DE_ENERO, tramosDeDias(DESDE_ENERO, 88, 'week', 0), 'week').map((x) => x.k)],
  [[{ k: 0, label: 'días 3', sub: null }], [{ k: 0, label: '1', sub: 'ene' }, { k: 1, label: '5', sub: null }, { k: 2, label: '12', sub: null }], [{ k: 0, label: 'ene', sub: '2026' }, { k: 1, label: 'feb', sub: null }], [1, 4, 7, 10, 13, 16, 19, 22, 25, 28], [0, 2, 4, 6, 8, 10, 12]]);
});

test('el backlog al acabar cada día: abierta desde que entra hasta que se resuelve; cerrada sin resolver, hasta su último cambio o, sin él, hasta que entró', () => {
  assert.deepEqual([backlogDeCadaDia(TRES_INCIDENCIAS, [0, 1, 2], 0, 4), backlogDeCadaDia(TRES_INCIDENCIAS, [0, 1, 2], 68 * 1440, 2), backlogDeCadaDia(CANCELADA, [0, 1], 0, 4), backlogDeCadaDia(RESUELTA_AL_EMPEZAR, [0], 0, 2)],
    [[1, 0, 0, 0], [0, 1], [1, 1, 0, 0], [0, 0]]);
});

test('la tendencia: mínimos cuadrados, el valor en el primer punto y cuánto cambia por punto; con un punto, plana', () => {
  const { a, b } = tendencia([5, 7, 5, 7]);
  assert.deepEqual([tendencia([10, 8, 6, 4]), tendencia([4, 6]), tendencia([3]), Math.abs(a - 5.4) < 1e-9 && Math.abs(b - 0.4) < 1e-9], [{ a: 10, b: -2 }, { a: 4, b: 2 }, { a: 3, b: 0 }, true]);
});

test('la evolución por semanas y por meses; comparando un periodo largo, las líneas sin sus puntos; con lo cargado recién empezado, lo dice', () => {
  assert.deepEqual([pintar({}, { evoStep: 'week' }).html, pintar({}, { evoStep: 'month' }).html, pintar({ lados: EMPRESAS, periodo: PERIODO_LARGO }).html, pintar({ desde: 2 * 43200 - 10 * 1440 }).html],
    [S.SALIDA_POR_SEMANAS, S.SALIDA_POR_MESES, S.SALIDA_PERIODO_LARGO, S.SALIDA_RECIEN_CARGADO]);
});

test('un periodo corto, sin el mes bajo el eje: de una persona, con la escala de su equipo, y comparando', () => {
  assert.deepEqual([pintar({ lados: UNA_PERSONA, periodo: PERIODO_CORTO }).html, pintar({ lados: EMPRESAS, periodo: PERIODO_CORTO }).html], [S.SALIDA_CORTO_DE_UNA_PERSONA, S.SALIDA_CORTO_EMPRESAS]);
});

test('lo cargado justo 30 días antes del periodo no lo avisa; comparando 62 días, las líneas con sus puntos; una persona, con la escala de todo su equipo', () => {
  assert.deepEqual([pintar({ desde: 2 * 43200 - 30 * 1440 }).html, pintar({ lados: EMPRESAS, periodo: PERIODO_DE_62_DIAS }).html, pintar({ lados: UNA_PERSONA, equipo: TODOS_DEL_EQUIPO }).html],
    [S.SALIDA_CARGADO_HACE_30_DIAS, S.SALIDA_62_DIAS, S.SALIDA_CON_SU_EQUIPO]);
});

test('al límite: la tendencia y lo más alto por debajo de uno, un periodo de un día, comparando dos días y 63 sin sus puntos, y por meses con más de un mes', () => {
  assert.deepEqual([evolucionDe(pintar({ columnas: UN_DIA_ABIERTA, periodo: PERIODO_DE_TRES_DIAS }).html), evolucionDe(pintar({ periodo: PERIODO_DE_UN_DIA }).html), evolucionDe(pintar({ lados: EMPRESAS, periodo: PERIODO_DE_DOS_DIAS }).html),
    evolucionDe(pintar({ lados: EMPRESAS, periodo: PERIODO_DE_63_DIAS }).html), evolucionDe(pintar({ periodo: PERIODO_LARGO }, { evoStep: 'month' }).html)],
  [S.SALIDA_TENDENCIA_BAJO_UNO, S.SALIDA_UN_DIA, S.SALIDA_DOS_DIAS_COMPARANDO, S.SALIDA_63_DIAS_COMPARANDO, S.SALIDA_LARGO_POR_MESES]);
});

test('con muchos días, cada barra mide al menos un punto', () => {
  assert.deepEqual(anchosDeLasBarras(pintar({ periodo: PERIODO_DE_700_DIAS, fin: FIN_LEJANO }).html), ['1.0']);
});

test('con más módulos, centros y proyectos de los que caben: los primeros y el resto, de un lado y comparando', () => {
  assert.deepEqual([pintar({ columnas: MUCHAS, lado: LADO_DE_MUCHAS, equipo: LADO_DE_MUCHAS }).html, pintar({ columnas: MUCHAS, lado: LADO_DE_MUCHAS, equipo: LADO_DE_MUCHAS, lados: EMPRESAS }).html],
    [S.SALIDA_MUCHAS_DE_UN_LADO, S.SALIDA_MUCHAS_COMPARANDO]);
});
