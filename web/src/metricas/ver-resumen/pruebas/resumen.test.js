import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pintar } from './ayudantes.js';
import { DESDE_EL_PRINCIPIO, DESDE_EL_SEGUNDO_MES, EMPRESAS, MISMAS_ENTRANTES, RECIENTE, SIN_ABIERTAS, SOLO_INDRA, SOLO_RESUELTAS } from './constantes.js';
import { SALIDA_CON_FILTROS, SALIDA_DE_UN_LADO, SALIDA_DESDE_EL_PRINCIPIO, SALIDA_EMPRESAS, SALIDA_POR_SISTEMA, SALIDA_SIN_ABIERTAS, SALIDA_UN_MES_FISCAL, SALIDA_RECIENTE, SALIDA_SOLO_RESUELTAS, SALIDA_SOLO_INDRA, SALIDA_DESDE_EL_SEGUNDO_MES, SALIDA_MISMAS_ENTRANTES } from './constantes-salidas.js';

test('Resumen de un lado: la corona de lo abierto con su IDMTTR, A vigilar, el último mes del periodo con lo abierto por prioridad y mes a mes', () => {
  const { m, html } = pintar();
  assert.deepEqual([html, m.anchos], [SALIDA_DE_UN_LADO, ['pr:true:3/4', 'pr:true:1/4', 'pr:true:0/4']]);
});

test('comparando: una corona por lado, A vigilar de cada uno y mes a mes con una fila por lado', () => {
  assert.equal(pintar({ lados: EMPRESAS }).html, SALIDA_EMPRESAS);
});

test('comparando SISU y SGA: una corona por sistema', () => {
  assert.equal(pintar({}, { ssCmp: true }).html, SALIDA_POR_SISTEMA);
});

test('sin nada abierto: la corona lo dice', () => {
  assert.equal(pintar({ columnas: SIN_ABIERTAS }).html, SALIDA_SIN_ABIERTAS);
});

test('con una prioridad y un sistema elegidos: la prioridad, destacada, las demás apagadas, y el sistema marcado', () => {
  assert.equal(pintar({ elegido: { pr: new Set([2]), ss: new Set([0]) } }).html, SALIDA_CON_FILTROS);
});

test('un periodo desde el primer mes, con el mes anterior entero; y un año fiscal de un solo mes', () => {
  assert.deepEqual([pintar({ periodo: DESDE_EL_PRINCIPIO }).html, pintar({ ultimo: 0 }).html], [SALIDA_DESDE_EL_PRINCIPIO, SALIDA_UN_MES_FISCAL]);
});

test('con solo lo más reciente abierto: el IDMTTR baja el MTTR', () => {
  assert.equal(pintar({ columnas: RECIENTE, snap: 121000 }).html, SALIDA_RECIENTE);
});

test('un mes en el que solo se resolvió: sin las cifras de lo recibido, con lo resuelto por día', () => {
  assert.equal(pintar({ columnas: SOLO_RESUELTAS }).html, SALIDA_SOLO_RESUELTAS);
});

test('comparando con un lado sin nada: sus cifras, con raya', () => {
  assert.equal(pintar({ lados: EMPRESAS, lado: SOLO_INDRA }).html, SALIDA_SOLO_INDRA);
});

test('un periodo que empieza en un mes con otro antes: el primero se compara con ese', () => {
  assert.equal(pintar({ periodo: DESDE_EL_SEGUNDO_MES }).html, SALIDA_DESDE_EL_SEGUNDO_MES);
});

test('un mes con las mismas entrantes que el anterior: la flecha, sin color', () => {
  assert.equal(pintar({ columnas: MISMAS_ENTRANTES }).html, SALIDA_MISMAS_ENTRANTES);
});
