import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLUMNAS_DE_LA_SABANA } from '../constantes-sabana.js';
import { abiertaEl, idDeLaIncidencia, tituloTrasElGuion } from '../ayudantes-sabana.js';
import { periodoEnPalabras, rangoEnPalabras } from '../ayudantes-periodo.js';
import { DIA } from '../constantes-tiempo.js';
import { MODELO_ANTIGUO, MODELO_DE_LA_SABANA, MODELO_SIN_VN } from './constantes-sabana.js';

test('la sábana: cada columna de cada incidencia, con su nombre, si va como cifra y por qué se ordena', () => {
  const filas = [0, 1].map((i) => COLUMNAS_DE_LA_SABANA.map(([, valor]) => valor(MODELO_DE_LA_SABANA, i)));
  assert.deepEqual(COLUMNAS_DE_LA_SABANA.map(([nombre]) => nombre), ['Incidencia', 'Abierta', 'Título', 'Prioridad', 'Estado', 'Responsable', 'Centro', 'Módulo', 'SISU o SGA', 'Antigüedad', 'Vendor Ticket Number']);
  assert.deepEqual(filas, [
    ['INC000000000007', '01/01/2026 01:05', '100001 High ECOM ZARA C1 EWMS - Etiqueta mal', 'Alta', 'Asignada', '', 'Centro 1', 'Módulo 2', 'SGA', '2 días 55 min', ''],
    ['INC000001234567', '02/01/2026 09:20', 'Sin guion', 'Baja', 'Pendiente · Client action required', 'Persona 3', 'Centro 2', 'Módulo 1', 'SISU', '17 h', 'TEC: SGA-1 / SGA-2'],
  ]);
  assert.deepEqual(COLUMNAS_DE_LA_SABANA.map(([, , cifra]) => cifra ?? null), [null, null, null, null, null, null, null, null, null, 'num', null]);
  assert.deepEqual(COLUMNAS_DE_LA_SABANA.filter(([, , , orden]) => orden).map(([nombre, , , orden]) => [nombre, orden(MODELO_DE_LA_SABANA, 1)]), [['Abierta', 2000], ['Antigüedad', 1000]]);
});

test('la sábana con una copia calculada antigua, sin el Vendor Ticket Number: vacío', () => {
  assert.deepEqual([COLUMNAS_DE_LA_SABANA.at(-1)[1](MODELO_ANTIGUO, 0), COLUMNAS_DE_LA_SABANA.at(-1)[1](MODELO_SIN_VN, 0)], ['', '']);
});

test('el número de una incidencia, con sus ceros, y cuándo se abrió, con la hora tal cual viene', () => {
  assert.deepEqual([idDeLaIncidencia(1), idDeLaIncidencia(123456789012)], ['INC000000000001', 'INC123456789012']);
  assert.deepEqual([abiertaEl(MODELO_DE_LA_SABANA, 0), abiertaEl(MODELO_DE_LA_SABANA, 600), abiertaEl(MODELO_DE_LA_SABANA, DIA - 1)], ['01/01/2026 00:00', '01/01/2026 10:00', '01/01/2026 23:59']);
});

test('el título tras el guion: sin guion, entero; acabado en guion, entero también', () => {
  assert.deepEqual(['100001 High ECOM ZARA C1 EWMS - Etiqueta mal', 'Sin guion', 'Acaba en guion -', 'a-b-c', '-', '-abc'].map(tituloTrasElGuion), ['Etiqueta mal', 'Sin guion', 'Acaba en guion -', 'b-c', '-', 'abc']);
});

test('un título vacío se queda vacío; uno que no es texto no se admite, porque el bridge siempre lo da como texto', () => {
  assert.equal(tituloTrasElGuion(''), '');
  assert.throws(() => tituloTrasElGuion(undefined), TypeError);
});

test('el periodo en palabras: del primer día al último, incluido', () => {
  assert.equal(periodoEnPalabras(MODELO_DE_LA_SABANA), '02/01/2026 – 02/01/2026');
  assert.equal(periodoEnPalabras({ BASE: MODELO_DE_LA_SABANA.BASE, S: { d0: 0, d1: 31 * DIA } }), '01/01/2026 – 31/01/2026');
  assert.equal(periodoEnPalabras({ BASE: MODELO_DE_LA_SABANA.BASE, S: { d0: DIA - 1, d1: DIA } }), '01/01/2026 – 01/01/2026');
});

test('un rango en palabras: del primer día al último, incluido', () => {
  assert.deepEqual([rangoEnPalabras(MODELO_DE_LA_SABANA, [0, 31 * DIA]), rangoEnPalabras(MODELO_DE_LA_SABANA, [DIA - 1, DIA])], ['01/01/2026 – 31/01/2026', '01/01/2026 – 01/01/2026']);
});
