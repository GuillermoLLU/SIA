import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pintar } from './ayudantes.js';
import { conElMismoTrabajo, cuandoPasanAEnCurso, lasCifras, mesAMes, porTurno } from './ayudantes-trozos.js';
import { DOS_PERSONAS, EMPRESAS, EQUIPO_Y_PERSONA, PERSONA_Y_EQUIPO } from './constantes.js';
import { AL_REVES, CON_CUATRO, EMPEZADA_AL_ABRIR, JUSTO_TREINTA, LO_ESPERADO, MEJORES, MES_PEOR, SIN_PRIORIDAD, TURNO_JUSTO_TREINTA, TURNO_PEOR } from './constantes-limites.js';
import { SABANA, SALIDA_ABIERTAS_AHORA, SALIDA_CIFRAS_CON_FILTROS, SALIDA_CIFRAS_CON_FILTROS_EMPRESAS, SALIDA_CON_CUATRO, SALIDA_DE_UN_LADO, SALIDA_DOS_PERSONAS, SALIDA_EMPRESAS, SALIDA_EQUIPO_Y_PERSONA, SALIDA_INICIO_AL_REVES, SALIDA_INICIO_MEJORES, SALIDA_INICIO_SIN_PRIORIDAD, SALIDA_LO_ESPERADO, SALIDA_MES_JUSTO_TREINTA, SALIDA_MES_PEOR, SALIDA_PERSONA_Y_EQUIPO, SALIDA_SIN_ALTAS, SALIDA_SIN_FILAS, SALIDA_SIN_FILAS_EMPRESAS, SALIDA_SOLO_DEL_PERIODO, SALIDA_TURNO_JUSTO_TREINTA, SALIDA_TURNO_PEOR } from './constantes-salidas.js';

test('SLAs de un lado, del periodo: el selector, las cifras, cuándo pasan a En curso, mes a mes, por turno, por prioridad y tarjeta, las fichas y la sábana de lo que corre prisa', () => {
  const { m, html, lista, sabana } = pintar();
  assert.deepEqual([html, lista, sabana, m.pasos], [SALIDA_DE_UN_LADO, [5, 4, 3, 6, 7, 1], SABANA, ['filas ini todas', 'ancho pr', 'amplio month:0', 'amplio tu:0,tu:1,tu:2,we:0,we:1', 'amplio pr:1,pr:2,pr:3,pr:4,tj:0,tj:1,es:0,es:1', 'filas mo todas', 'filas ce todas']]);
});

test('abiertas ahora: lo abierto de todo lo cargado y, al acabar, el periodo de antes', () => {
  const { m, html, lista } = pintar({}, { slaNow: true });
  assert.deepEqual([html, lista, m.S], [SALIDA_ABIERTAS_AHORA, [5, 4, 3], { sides: [{ company: 0 }, null], d0: 1440, d1: 2880, wideKeep: null }]);
  assert.deepEqual(m.pasos, ['periodo 0-9999', 'refiltrar', 'filas  0001110000000100', 'filas ini 0001110000000100', 'ancho pr', 'amplio month:0', 'amplio tu:0,tu:1,tu:2,we:0,we:1', 'amplio pr:1,pr:2,pr:3,pr:4,tj:0,tj:1,es:0,es:1', 'filas mo 0001110000000100', 'filas ce 0001110000000100', 'periodo 1440-2880', 'refiltrar']);
});

test('comparando, abiertas ahora: la comparación, también de lo abierto', () => {
  assert.deepEqual(pintar({ lados: EMPRESAS }, { slaNow: true }).m.pasos, ['periodo 0-9999', 'refiltrar', 'filas  0001110000000100', 'filas ini 0001110000000100', 'ancho pr', 'amplio month:1,month:2,month:3', 'amplio pr:1,pr:2,pr:3,pr:4', 'periodo 1440-2880', 'refiltrar']);
});

test('en Servicio, solo el periodo: sin el selector y del periodo aunque se viniera de lo abierto ahora', () => {
  const { m, html } = pintar({}, { slaNow: true, periodOnly: true });
  assert.deepEqual([html, m.pasos], [SALIDA_SOLO_DEL_PERIODO, ['filas ini todas', 'ancho pr', 'amplio month:0', 'amplio tu:0,tu:1,tu:2,we:0,we:1', 'amplio pr:1,pr:2,pr:3,pr:4,tj:0,tj:1,es:0,es:1', 'filas mo todas', 'filas ce todas']]);
});

test('comparando empresas: cada prioridad, con el mismo trabajo, mes a mes y por prioridad sin «Título sin descripción»', () => {
  const { html, lista } = pintar({ lados: EMPRESAS });
  assert.deepEqual([html, lista], [SALIDA_EMPRESAS, [5, 4, 3, 6, 7, 1]]);
});

test('una persona frente a su equipo: con el mismo trabajo, por persona del equipo y mes a mes con lo que falta en el registro', () => {
  const { html, lista } = pintar({ lados: PERSONA_Y_EQUIPO, porCabeza: true });
  assert.deepEqual([html, lista], [SALIDA_PERSONA_Y_EQUIPO, [5, 4, 3, 6, 7, 1]]);
});

test('dos personas, sin «con el mismo trabajo»; el equipo frente a una persona, con él', () => {
  assert.deepEqual([pintar({ lados: DOS_PERSONAS, porCabeza: true }).html, pintar({ lados: EQUIPO_Y_PERSONA, porCabeza: true }).html], [SALIDA_DOS_PERSONAS, SALIDA_EQUIPO_Y_PERSONA]);
});

test('sin nada que mirar: las cifras sin dato y la sábana vacía', () => {
  const { html, lista } = pintar({ filas: [] });
  assert.deepEqual([html, lista, pintar({ lados: EMPRESAS, filas: [] }).html], [SALIDA_SIN_FILAS, [], SALIDA_SIN_FILAS_EMPRESAS]);
});

test('las cifras se pinchan para filtrar y, con su filtro elegido, salen marcadas, de un lado y comparando', () => {
  assert.deepEqual([lasCifras(pintar({ elegido: ['pr:2', 'q:1'] }).html), lasCifras(pintar({ lados: EMPRESAS, elegido: ['pr:2', 'q:0'] }).html)], [SALIDA_CIFRAS_CON_FILTROS, SALIDA_CIFRAS_CON_FILTROS_EMPRESAS]);
});

test('cuándo pasan a En curso, comparando: en verde quien va mejor con al menos 10 incidencias cada uno y sin verse igual; sin verde con un lado sin dato o con menos de 10', () => {
  assert.deepEqual([cuandoPasanAEnCurso(pintar({ ...MEJORES, lados: EMPRESAS }).html), cuandoPasanAEnCurso(pintar({ ...AL_REVES, lados: EMPRESAS }).html)], [SALIDA_INICIO_MEJORES, SALIDA_INICIO_AL_REVES]);
});

test('mes a mes: en ocre un mes con al menos 30 incidencias que va claramente peor que el total; con justo 30, también', () => {
  assert.deepEqual([mesAMes(pintar(MES_PEOR).html), mesAMes(pintar(JUSTO_TREINTA).html)], [SALIDA_MES_PEOR, SALIDA_MES_JUSTO_TREINTA]);
});

test('con el mismo trabajo: lo de su equipo en cada prioridad y módulo con al menos 5, si no el de la prioridad; sin lo que no cuenta ni las prioridades que el equipo no tiene', () => {
  assert.deepEqual([conElMismoTrabajo(pintar({ ...LO_ESPERADO, lados: PERSONA_Y_EQUIPO, porCabeza: true }).html), conElMismoTrabajo(pintar({ ...CON_CUATRO, lados: PERSONA_Y_EQUIPO, porCabeza: true }).html)], [SALIDA_LO_ESPERADO, SALIDA_CON_CUATRO]);
});

test('sin altas entre las prioridades: la columna de las altas, sin dato', () => {
  assert.equal(pintar({ lados: EMPRESAS, prios: [1] }).html, SALIDA_SIN_ALTAS);
});

test('la sábana: una abierta que pasó a En curso al abrirse va dentro del SLA y no corre prisa', () => {
  assert.deepEqual(pintar(EMPEZADA_AL_ABRIR).lista, []);
});

test('cuándo pasan a En curso: el tono de cada tramo, por la parte mayor de las prioridades, sin contar la fila de todas', () => {
  assert.equal(cuandoPasanAEnCurso(pintar(SIN_PRIORIDAD).html), SALIDA_INICIO_SIN_PRIORIDAD);
});

test('por turno: en ocre un turno con al menos 30 incidencias que va claramente peor que el total, con el total en su tooltip; con justo 30, también', () => {
  assert.deepEqual([porTurno(pintar(TURNO_PEOR).html), porTurno(pintar(TURNO_JUSTO_TREINTA).html)], [SALIDA_TURNO_PEOR, SALIDA_TURNO_JUSTO_TREINTA]);
});
