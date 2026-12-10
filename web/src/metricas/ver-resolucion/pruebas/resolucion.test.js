import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pintar } from './ayudantes.js';
import { DOS_PERSONAS, EMPRESAS, EQUIPO_Y_PERSONA, PERSONA_Y_EQUIPO } from './constantes.js';
import { CINCO_Y_CUATRO, CUARENTA, DIECISIETE_MODULOS, JUSTO_TREINTA, MESES_DE_TREINTA, MESES_DEL_MES_PEOR, NUEVE, ORDEN_DE_MODULOS, PERSONA_HASTA_EL_34, PERSONA_SIN_RESUELTAS, SEIS, SETENTA, TODO_DE_UN_LADO, TRES_Y_TRES, UN_MES_PEOR } from './constantes-limites.js';
import { SALIDA_CON_RESTO, SALIDA_JUSTO_TREINTA, SALIDA_ORDEN_DE_MODULOS, SALIDA_DE_UN_LADO, SALIDA_DOS_PERSONAS, SALIDA_EMPRESAS, SALIDA_EQUIPO_Y_PERSONA, SALIDA_PERSONA_SIN_RESUELTAS, SALIDA_PERSONA_Y_EQUIPO, SALIDA_SIN_FILAS, SALIDA_UN_MES_PEOR } from './constantes-salidas.js';

test('Resolución de un lado: las cifras, cuánto tardan, mes a mes, en qué se va el tiempo y la ficha de los módulos', () => {
  const { m, html } = pintar();
  assert.deepEqual([html, m.ancho], [SALIDA_DE_UN_LADO, ['es', 'pr', 'month', 'pr', 'es', 'tj']]);
});

test('comparando empresas: las cifras de cada una, cuánto tardan y mes a mes, sin los módulos', () => {
  const { m, html } = pintar({ lados: EMPRESAS });
  assert.deepEqual([html, m.ancho], [SALIDA_EMPRESAS, ['es', 'pr', 'month']]);
});

test('una persona frente a su equipo: la media frente a sus mismos módulos y módulo a módulo', () => {
  assert.equal(pintar({ lados: PERSONA_Y_EQUIPO, porCabeza: true, elegido: ['mo:1'] }).html, SALIDA_PERSONA_Y_EQUIPO);
});

test('dos personas, o el equipo frente a una persona', () => {
  assert.deepEqual([pintar({ lados: DOS_PERSONAS, porCabeza: true }).html, pintar({ lados: EQUIPO_Y_PERSONA, porCabeza: true }).html], [SALIDA_DOS_PERSONAS, SALIDA_EQUIPO_Y_PERSONA]);
});

test('sin nada que mirar: las cifras sin dato', () => {
  assert.equal(pintar({}, []).html, SALIDA_SIN_FILAS);
});

test('un mes con al menos 30 resueltas que va claramente peor que el total, en ocre', () => {
  assert.equal(pintar({ columnas: UN_MES_PEOR, lado: TODO_DE_UN_LADO, meses: MESES_DEL_MES_PEOR }, SETENTA).html, SALIDA_UN_MES_PEOR);
});

test('con más de 15 módulos de la persona, los 15 con más resueltas suyas y el resto en una fila; sus módulos que el equipo no tiene cuentan con la media del equipo', () => {
  assert.equal(pintar({ columnas: DIECISIETE_MODULOS, lado: PERSONA_HASTA_EL_34, lados: PERSONA_Y_EQUIPO, porCabeza: true }, CUARENTA).html, SALIDA_CON_RESTO);
});

test('una persona sin nada resuelto: su media y la de sus módulos, sin dato', () => {
  assert.equal(pintar({ columnas: PERSONA_SIN_RESUELTAS, lado: TRES_Y_TRES, lados: PERSONA_Y_EQUIPO, porCabeza: true }, SEIS).html, SALIDA_PERSONA_SIN_RESUELTAS);
});

test('al límite: un mes con justo 30 resueltas ya se marca peor; los módulos, por lo que lleva la persona antes que por el total, y una media de 0 minutos del equipo cuenta', () => {
  assert.equal(pintar({ columnas: JUSTO_TREINTA, lado: TODO_DE_UN_LADO, meses: MESES_DE_TREINTA }, SETENTA).html, SALIDA_JUSTO_TREINTA);
  assert.equal(pintar({ columnas: ORDEN_DE_MODULOS, lado: CINCO_Y_CUATRO, lados: PERSONA_Y_EQUIPO, porCabeza: true }, NUEVE).html, SALIDA_ORDEN_DE_MODULOS);
});
