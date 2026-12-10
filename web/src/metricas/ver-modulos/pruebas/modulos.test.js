import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearPestanaModulos } from '../ver-modulos.js';
import { herramientasDePrueba, modeloDePrueba } from './ayudantes.js';
import { DOS_PERSONAS, EMPRESAS, LADO_DE_MUCHAS, MUCHAS, NINGUNA_ABIERTA, PERSONAS_SOLAS, PERSONAS_Y_EMPRESA, TODAS_LAS_MUCHAS } from './constantes.js';
import { SALIDA_ABIERTAS_AHORA, SALIDA_COMPARANDO_EMPRESAS, SALIDA_CON_PERSONAS, SALIDA_DEL_EQUIPO, SALIDA_DEL_PERIODO, SALIDA_DOS_PERSONAS, SALIDA_MAS_DE_LOS_QUE_CABEN, SALIDA_POR_CABEZA } from './constantes-salidas.js';

test('Módulos y focos del periodo: el selector, las tres secciones con sus mapas y sus fichas, y quién lleva cada módulo', () => {
  const m = modeloDePrueba();
  assert.equal(crearPestanaModulos(herramientasDePrueba(m))(m.rows(), {}), SALIDA_DEL_PERIODO);
});

test('solo del periodo, en Servicio y en Equipo: sin el selector de abiertas ahora', () => {
  const m = modeloDePrueba();
  assert.equal(crearPestanaModulos(herramientasDePrueba(m, { periodOnly: true }))(m.rows(), {}), SALIDA_DEL_PERIODO.replace(/<div class="mt-hoy-picks">.*?<\/div><\/div>/, ''));
});

test('con personas en el primer lado: sin quién lleva cada módulo', () => {
  const m = modeloDePrueba({ lados: PERSONAS_SOLAS });
  assert.equal(crearPestanaModulos(herramientasDePrueba(m))(m.rows(), {}), SALIDA_CON_PERSONAS);
});

test('comparando empresas: no las compara, se ve solo la primera y lo dice', () => {
  const m = modeloDePrueba({ lados: EMPRESAS });
  assert.equal(crearPestanaModulos(herramientasDePrueba(m))(m.rows(), {}), SALIDA_COMPARANDO_EMPRESAS);
});

test('comparando personas con una empresa: qué toca cada uno, y la empresa por persona de su equipo', () => {
  const m = modeloDePrueba({ lados: PERSONAS_Y_EMPRESA, porCabeza: true });
  assert.equal(crearPestanaModulos(herramientasDePrueba(m))(m.rows(), {}), SALIDA_POR_CABEZA);
});

test('comparando dos personas: qué toca cada uno, sin la media por persona', () => {
  const m = modeloDePrueba({ lados: DOS_PERSONAS, porCabeza: true });
  assert.equal(crearPestanaModulos(herramientasDePrueba(m))(m.rows(), {}), SALIDA_DOS_PERSONAS);
});

test('abiertas ahora: de todo lo cargado, solo lo abierto; al acabar, el periodo como estaba', () => {
  const m = modeloDePrueba();
  assert.equal(crearPestanaModulos(herramientasDePrueba(m, { modNow: true }))(m.rows(), {}), SALIDA_ABIERTAS_AHORA);
  assert.deepEqual([m.S.d0, m.S.d1, m.S.wideKeep], [1440, 2880, null]);
  assert.deepEqual(m.pasos, ['filas  todas', 'periodo 0-9000', 'refiltrar', 'filas  01', 'filas  01', 'filas mo 01', 'filas  01', 'filas ce 01', 'filas  01', 'filas tp 01', 'periodo 1440-2880', 'refiltrar']);
});

test('en Equipo: lo resuelto con técnico, por técnico y módulo y por técnico y centro', () => {
  const m = modeloDePrueba();
  assert.equal(crearPestanaModulos(herramientasDePrueba(m))(m.rows(), { face: 'equipo' }), SALIDA_DEL_EQUIPO);
});

test('en otra vista que no es Equipo, Módulos y focos de siempre; sin filas, o con una que no existe, quién lleva cada módulo dice que no hay datos', () => {
  const m = modeloDePrueba(), pestana = crearPestanaModulos(herramientasDePrueba(m));
  assert.equal(pestana(m.rows(), { face: 'tecnicas' }), SALIDA_DEL_PERIODO);
  for (const filas of [[], [99]]) assert.match(pestana(filas, {}), /«Quién lleva cada módulo»[^>]*><p class="mt-mut mt-small" data-marca="sin-duenos">Sin datos con estos filtros\.<\/p><\/card>/);
});

test('comparando, con más módulos, centros y temas de los que caben: los 12, los 8 y los 8 primeros y el resto', () => {
  const m = modeloDePrueba({ lados: DOS_PERSONAS, porCabeza: true, columnas: MUCHAS, abiertas: NINGUNA_ABIERTA, filas: TODAS_LAS_MUCHAS, lado: LADO_DE_MUCHAS });
  assert.equal(crearPestanaModulos(herramientasDePrueba(m))(m.rows(), {}), SALIDA_MAS_DE_LOS_QUE_CABEN);
});
