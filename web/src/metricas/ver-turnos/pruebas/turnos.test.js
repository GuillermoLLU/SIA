import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pintar } from './ayudantes.js';
import { ABIERTAS_DE_SISU, ELEGIDOS, EMPRESAS, IGUALES, NINGUNA, SOLO_POR_LA_MANANA, SOLO_SGA, SOLO_SISU, TURNO_DE_SISU_ELEGIDO, UN_FIN_DE_SEMANA, UNA_PERSONA } from './constantes.js';
import * as S from './constantes-salidas.js';

test('los turnos de 24 h: el selector con entre semana o fin de semana, las cifras por turno, el día en 24 horas, lo que se queda, la prioridad, turno a turno y los mapas de la semana', () => {
  assert.deepEqual([pintar(), pintar({ filtros: SOLO_SGA })].map((v) => [v.html, v.pedidas]), [S.SALIDA_24_HORAS, S.SALIDA_SOLO_SGA]);
});

test('los turnos de 24 h comparando empresas, con una persona a un lado (sin las personas activas) y con un turno, un día y una hora elegidos', () => {
  assert.deepEqual([pintar({ lados: EMPRESAS }), pintar({ lados: UNA_PERSONA }), pintar({ filtros: ELEGIDOS })].map((v) => [v.html, v.pedidas]),
    [S.SALIDA_24_HORAS_EMPRESAS, S.SALIDA_24_HORAS_UNA_PERSONA, S.SALIDA_24_HORAS_ELEGIDOS]);
});

test('solo SISU: sus dos turnos, de lunes a viernes, con lo de fuera de turno; también comparando y con un turno elegido y una persona', () => {
  assert.deepEqual([pintar({ filtros: SOLO_SISU }), pintar({ filtros: SOLO_SISU, lados: EMPRESAS }), pintar({ filtros: TURNO_DE_SISU_ELEGIDO, lados: UNA_PERSONA })].map((v) => [v.html, v.pedidas]),
    [S.SALIDA_SISU, S.SALIDA_SISU_EMPRESAS, S.SALIDA_SISU_UNA_PERSONA]);
});

test('SISU frente a SGA, entre semana; comparando lados no se pide y salen los turnos de 24 h', () => {
  assert.deepEqual([pintar({}, { ssCmp: true }), pintar({ lados: EMPRESAS }, { ssCmp: true })].map((v) => [v.html, v.pedidas]), [S.SALIDA_SISU_FRENTE_A_SGA, S.SALIDA_COMPARANDO_LADOS_SIN_SISTEMAS]);
});

test('sin filas: los turnos de 24 h y SISU frente a SGA, sin datos', () => {
  assert.deepEqual([pintar({ filas: NINGUNA }), pintar({ filas: NINGUNA }, { ssCmp: true })].map((v) => [v.html, v.pedidas]), [S.SALIDA_SIN_FILAS, S.SALIDA_SISU_FRENTE_A_SGA_SIN_FILAS]);
});

test('al límite: SISU frente a SGA en un periodo sin días laborables, con lo de SISU sin resolver y con las dos cifras iguales; solo SISU con todo por la mañana', () => {
  assert.deepEqual([pintar({ periodo: UN_FIN_DE_SEMANA }, { ssCmp: true }), pintar({ filas: ABIERTAS_DE_SISU }, { ssCmp: true }), pintar({ filas: IGUALES }, { ssCmp: true }), pintar({ filtros: SOLO_SISU, filas: SOLO_POR_LA_MANANA })].map((v) => [v.html, v.pedidas]),
    [S.SALIDA_SISU_FRENTE_A_SGA_SIN_LABORABLES, S.SALIDA_SISU_FRENTE_A_SGA_SIN_RESOLVER, S.SALIDA_SISU_FRENTE_A_SGA_IGUALES, S.SALIDA_SISU_SOLO_POR_LA_MANANA]);
});
