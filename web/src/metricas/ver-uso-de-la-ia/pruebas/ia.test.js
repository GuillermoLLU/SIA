import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pintar } from './ayudantes.js';
import { DIEZ_EN_UN_LADO, DOS_PERSONAS, EMPRESAS, EQUIPO_Y_PERSONA, IA_DESDE_EL_MES_DOS, LADO_DE_MUCHAS, MESES_DE_MUCHAS, MESES_DE_TREINTA, MITAD_Y_MITAD, MUCHAS, PERSONA_Y_EQUIPO, SETENTA, SIN_MARCAS, SIN_MODULOS, TREINTA_PEOR } from './constantes.js';
import { SALIDA_DE_UN_LADO, SALIDA_DOS_PERSONAS, SALIDA_EMPRESAS, SALIDA_EMPRESAS_SIN_FILAS, SALIDA_EQUIPO_Y_PERSONA, SALIDA_JUSTO_DIEZ, SALIDA_JUSTO_TREINTA, SALIDA_PERSONA_SIN_MODULOS, SALIDA_PERSONA_Y_EQUIPO, SALIDA_QUIEN_VA_MEJOR, SALIDA_SIN_FILAS, SALIDA_SIN_MARCAS, SALIDA_SIN_MARCAS_COMPARANDO, SALIDA_UN_MES_PEOR } from './constantes-salidas.js';

test('Uso de la IA de un lado: las cajas de arriba, mes a mes, según cómo sale y la ficha de los módulos', () => {
  assert.equal(pintar().html, SALIDA_DE_UN_LADO);
});

test('comparando empresas: las cifras de cada una, con las personas que la usan, mes a mes y en qué trabajo', () => {
  const { m, html } = pintar({ lados: EMPRESAS });
  assert.deepEqual([html, m.ancho], [SALIDA_EMPRESAS, ['month:1,month:2,month:3,month:4', 'pr:0,sv:0,es:0']]);
  assert.equal(pintar({ lados: EMPRESAS }, []).html, SALIDA_EMPRESAS_SIN_FILAS);
});

test('una persona frente a su equipo: lo del equipo por persona, módulo a módulo de la persona y según cómo sale', () => {
  assert.equal(pintar({ lados: PERSONA_Y_EQUIPO, porCabeza: true }).html, SALIDA_PERSONA_Y_EQUIPO);
});

test('dos personas, o el equipo frente a una persona: sin lo de la empresa por persona y con los módulos de la persona', () => {
  assert.deepEqual([pintar({ lados: DOS_PERSONAS, porCabeza: true }).html, pintar({ lados: EQUIPO_Y_PERSONA, porCabeza: true }).html], [SALIDA_DOS_PERSONAS, SALIDA_EQUIPO_Y_PERSONA]);
});

test('sin nada que mirar, o sin ninguna marca de IA: las cajas lo dicen y las cifras van sin dato', () => {
  assert.deepEqual([pintar({}, []).html, pintar({ columnas: SIN_MARCAS }).html, pintar({ columnas: SIN_MARCAS, lados: PERSONA_Y_EQUIPO, porCabeza: true }).html], [SALIDA_SIN_FILAS, SALIDA_SIN_MARCAS, SALIDA_SIN_MARCAS_COMPARANDO]);
});

test('un mes con al menos 30 incidencias con IA que va claramente peor que el total, en ocre', () => {
  assert.equal(pintar({ columnas: MUCHAS, meses: MESES_DE_MUCHAS, lado: LADO_DE_MUCHAS }, SETENTA).html, SALIDA_UN_MES_PEOR);
});

test('comparando con al menos 10 incidencias por lado, en verde quien va mejor', () => {
  assert.equal(pintar({ columnas: MUCHAS, meses: MESES_DE_MUCHAS, lado: MITAD_Y_MITAD, lados: PERSONA_Y_EQUIPO, porCabeza: true }, SETENTA).html, SALIDA_QUIEN_VA_MEJOR);
});

test('al límite: un lado con justo 10 incidencias ya se colorea; un mes con justo 30 con IA ya se marca peor; una persona sin módulos, sin módulo a módulo', () => {
  assert.equal(pintar({ columnas: MUCHAS, meses: MESES_DE_MUCHAS, lado: DIEZ_EN_UN_LADO, lados: PERSONA_Y_EQUIPO, porCabeza: true }, SETENTA).html, SALIDA_JUSTO_DIEZ);
  assert.equal(pintar({ columnas: TREINTA_PEOR, meses: MESES_DE_TREINTA, lado: LADO_DE_MUCHAS }, SETENTA).html, SALIDA_JUSTO_TREINTA);
  assert.equal(pintar({ columnas: SIN_MODULOS, lados: PERSONA_Y_EQUIPO, porCabeza: true }).html, SALIDA_PERSONA_SIN_MODULOS);
});

test('el primer mes con IA es el primero en que alguna incidencia la tiene, aunque antes haya otras sin ella', () => {
  assert.match(pintar({ columnas: IA_DESDE_EL_MES_DOS }).html, /<span>Primer mes con IA<\/span><b>mes 2<\/b>/);
});
