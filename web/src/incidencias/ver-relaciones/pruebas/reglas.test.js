import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abiertasSinRelacionar, enlazadas, filtrosTexto, pasoSiguiente, pieDeLosPasos } from '../ayudantes-reglas.js';
import { OPCIONES, RELACIONES } from './constantes.js';

test('el número de la pestaña: las abiertas del método que aún no son de su familia', () => {
  assert.deepEqual([abiertasSinRelacionar(RELACIONES), abiertasSinRelacionar({ candidates: [] })], [2, 0]);
});

test('lo que dicen los filtros: el centro por su nombre (o su código), el módulo y las palabras; sin centro, todos', () => {
  assert.deepEqual([
    filtrosTexto({ center: '100297', module: 'PACKING', q: 'pda' }, OPCIONES), filtrosTexto({ center: '100999', module: '', q: '' }, OPCIONES), filtrosTexto({ center: '', module: '' }, OPCIONES),
  ], ['del centro BR · módulo PACKING · «pda»', 'del centro 100999', 'de todos los centros']);
});

test('el paso de «Buscar relaciones»: los antecedentes solo con la recurrencia hecha y ellos sin hacer', () => {
  assert.deepEqual([[false, false], [true, false], [true, true], [false, true]].map(([recurrence, background]) => pasoSiguiente({ recurrence, background })),
    ['recurrence', 'background', 'recurrence', 'recurrence']);
});

test('el pie de la pestaña según los pasos hechos', () => {
  assert.deepEqual([pieDeLosPasos({ recurrence: false, background: false }), pieDeLosPasos({ recurrence: true, background: false }), pieDeLosPasos({ recurrence: true, background: true })],
    ['Primero la recurrencia y, después, los antecedentes.', 'Los antecedentes, que faltan.', 'Las dos anotadas: vuelve a buscar si hace falta.']);
});

test('las enlazadas del CSV: una por cada «|», sin los espacios', () => {
  assert.deepEqual(enlazadas('INC1 | INC2|INC3 '), ['INC1', 'INC2', 'INC3']);
});
