import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filasPorPrioridad, filasPorTarjeta, losQueMas, mesesComoFilas } from '../ayudantes-filas.js';
import { comoTexto, lineasComoTexto } from './ayudantes-filas.js';
import { MODELO_DE_FILAS, SIN_LA_ULTIMA } from './constantes-filas.js';

test('las filas por prioridad: su nombre en español, quién la tiene y su filtro', () => {
  assert.deepEqual(comoTexto(filasPorPrioridad(MODELO_DE_FILAS)), ['Crítica:0,3:pr:1', 'Alta:1,2,4:pr:2']);
});

test('las filas por tarjeta: SGA, SISU, PRIO y sin tarjeta, con quién la tiene y su filtro', () => {
  assert.deepEqual(comoTexto(filasPorTarjeta(MODELO_DE_FILAS)), ['SGA:0,2:tj:0', 'SISU:1:tj:1', 'PRIO:2:tj:2', 'Sin tarjeta:3:tj:3']);
});

test('los meses del periodo como filas: el último cargado, con asterisco', () => {
  assert.deepEqual(comoTexto(mesesComoFilas(MODELO_DE_FILAS)), ['mes 1:0:month:1', 'mes 2:1,4:month:2', 'mes 3*:2,3:month:3']);
});

test('lo que más tiene, sin el filtro de esa dimensión: los primeros y, si hay más, el resto en una fila sin filtro', () => {
  assert.deepEqual([lineasComoTexto(losQueMas(MODELO_DE_FILAS, 'mo', SIN_LA_ULTIMA, 3)), lineasComoTexto(losQueMas(MODELO_DE_FILAS, 'mo', SIN_LA_ULTIMA, 2)), lineasComoTexto(losQueMas(MODELO_DE_FILAS, 'mo', SIN_LA_ULTIMA, 1))],
    [['módulo 3:0,1,4:mo:3', 'módulo 4:2:mo:4', 'módulo 5:3:mo:5'], ['módulo 3:0,1,4:mo:3', 'módulo 4:2:mo:4', 'Resto (1):3:undefined'], ['módulo 3:0,1,4:mo:3', 'Resto (2):2,3:undefined']]);
});
