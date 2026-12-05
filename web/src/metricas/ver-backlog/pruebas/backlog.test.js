import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pintar } from './ayudantes.js';
import { laSabana } from './ayudantes-sabana.js';
import { AL_LIMITE, CON_OTRO_MOTIVO, EMPRESAS, SIN_ABIERTAS, SIN_ESCALADAS, SIN_ULTIMO_CAMBIO } from './constantes.js';
import * as S from './constantes-salidas.js';

test('Backlog de un lado: la corona de lo abierto, los meses, la evolución, en qué situación está y desde cuándo y quién tiene qué', () => {
  assert.equal(pintar().html, S.SALIDA_DE_UN_LADO);
});

test('lo pendiente se mira sin el filtro de situación ni el de mes, y al acabar la vista vuelve a su periodo', () => {
  const { m } = pintar();
  assert.deepEqual([m.anchos, m.S.wideKeep, m.S.wideNow], [['sit:true:5/8', 'sit:true:2/8', 'sit:true:1/8', 'mes:true:8/12', 'mes:true:3/12', 'mes:true:1/12', 'mes:true:6/9', 'mes:true:2/9', 'mes:true:1/9', 'mo:undefined:8/12', 'vp:undefined:4/12', 'ce:undefined:8/12'], null, false]);
});

test('la sábana de lo abierto, de la más reciente a la más antigua, con el título tras el guion y el estado en español', () => {
  const { m, ui } = pintar();
  assert.deepEqual(laSabana(m, ui), S.SABANA);
});

test('comparando empresas: una corona por lado, las cifras, cómo se reparte y cómo está lo pendiente, en verde quien va mejor', () => {
  assert.equal(pintar({ lados: EMPRESAS }).html, S.SALIDA_EMPRESAS);
});

test('comparando por persona: las cifras y lo pendiente, por cabeza; sin días en el periodo, cuenta uno', () => {
  assert.equal(pintar({ lados: EMPRESAS, porPersona: true, cabezas: [2, 1], dias: 0 }).html, S.SALIDA_POR_PERSONA);
});

test('comparando SISU y SGA: una corona por sistema', () => {
  assert.equal(pintar({}, { ssCmp: true }).html, S.SALIDA_POR_SISTEMA);
});

test('sin nada abierto: la corona, los meses y lo escalado lo dicen', () => {
  assert.equal(pintar({ columnas: SIN_ABIERTAS }).html, S.SALIDA_SIN_ABIERTAS);
});

test('con alguna pendiente por otro motivo, sale en la corona y en las situaciones', () => {
  assert.equal(pintar({ columnas: CON_OTRO_MOTIVO }).html, S.SALIDA_CON_OTRO_MOTIVO);
});

test('sin nada escalado y sin la fecha del último cambio: la tabla lo dice y quién tiene qué no lleva esa columna', () => {
  assert.deepEqual([pintar({ columnas: SIN_ESCALADAS }).html, pintar({ columnas: SIN_ULTIMO_CAMBIO }).html], [S.SALIDA_SIN_ESCALADAS, S.SALIDA_SIN_ULTIMO_CAMBIO]);
});

test('con un mes y una persona elegidos: los demás meses, apagados, y la persona marcada', () => {
  assert.equal(pintar({ lados: EMPRESAS, elegido: { mes: new Set([1]), as: new Set([1]) } }).html, S.SALIDA_CON_FILTROS);
});

test('al límite: un lado sin nada abierto, un mes justo en el objetivo de MTTR, otro por debajo y otro sin nada de un lado; el IDMTTR, negativo y a cero', () => {
  assert.deepEqual([pintar({ lados: EMPRESAS, columnas: AL_LIMITE, snap: 90000 }).html, pintar({ columnas: AL_LIMITE, snap: 90000 }, { ssCmp: true }).html], [S.SALIDA_AL_LIMITE, S.SALIDA_AL_LIMITE_POR_SISTEMA]);
});
