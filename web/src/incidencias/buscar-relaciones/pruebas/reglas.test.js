import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeRelacionar, conLaElegida, cuandoDe, elegidasTexto, familiaDe, filtrosCon, filtrosTexto, mismosFiltros, papelEn } from '../ayudantes-reglas.js';
import { ANTECEDENTES, METODO, OPCIONES, PLAN_UNIRSE, RECURRENCIA } from './constantes.js';

test('los mismos filtros: centro, módulo y palabras (sin palabras, vacías)', () => {
  assert.deepEqual([mismosFiltros(METODO, { center: '100297', module: '' }), mismosFiltros(METODO, { ...METODO, center: '1' }), mismosFiltros(METODO, { ...METODO, module: 'X' }), mismosFiltros({ center: '', module: '' }, { ...METODO, center: '', q: 'pda' })],
    [true, false, false, false]);
});

test('lo que dicen los filtros: el centro por su nombre (o su código), el módulo y las palabras', () => {
  assert.deepEqual([filtrosTexto({ center: '100999', module: 'PACKING', q: 'pda' }, OPCIONES), filtrosTexto({ center: '1', module: '', q: '' }, OPCIONES), filtrosTexto({ center: '', module: '' }, OPCIONES)],
    ['del centro PL · módulo PACKING · «pda»', 'del centro 1', 'de todos los centros']);
});

test('los filtros con un cambio: con lo escrito si lo hay, y en los antecedentes con su periodo', () => {
  assert.deepEqual([filtrosCon(RECURRENCIA, 'recurrence', null, { center: '' }), filtrosCon(RECURRENCIA, 'recurrence', 'pda', {}), filtrosCon(ANTECEDENTES, 'background', undefined, { days: '30' })],
    [{ center: '', module: '', q: '' }, { center: '100297', module: '', q: 'pda' }, { center: '100297', module: '', q: '', days: '30' }]);
});

test('marcar y desmarcar una elegida, sin tocar las demás', () => {
  const antes = new Set(['INC1']);
  assert.deepEqual([[...conLaElegida(antes, 'INC2', true)], [...conLaElegida(antes, 'INC1', false)], [...antes]], [['INC1', 'INC2'], [], ['INC1']]);
});

test('el papel de cada una en el plan', () => {
  assert.deepEqual(['INC9', 'INC5', 'INC2'].map((id) => papelEn(PLAN_UNIRSE, id)), ['padre', 'seUne', 'dentro']);
});

test('cuándo: abierta, resuelta o cerrada', () => {
  assert.deepEqual([cuandoDe({ status: 'ASSIGNED', reported: '2026-12-01 09:00' }), cuandoDe({ status: 'RESOLVED', resolved: '2026-12-02 10:00' }), cuandoDe({ status: 'CLOSED', resolved: '2026-12-03 11:00' })],
    ['abierta el 01/12 09:00', 'resuelta el 02/12 10:00', 'cerrada el 03/12 11:00']);
});

test('el aviso al relacionar: su aviso, unirse o un grupo nuevo', () => {
  assert.deepEqual([avisoDeRelacionar({ warning: 'Solo en SIA', kind: 'join' }), avisoDeRelacionar({ kind: 'join', parent: 'INC9' }), avisoDeRelacionar({ kind: 'new', parent: 'INC1' })],
    ['Solo en SIA', 'Unidas en Remedy al grupo de INC9.', 'Grupo nuevo en Remedy: la padre es INC1.']);
});

test('la familia de una tarjeta y lo elegido', () => {
  assert.deepEqual([familiaDe({ parent: 'INC9', children: [] }), familiaDe({ parent: null, children: ['a', 'b'] }), familiaDe({ parent: null, children: [] })], ['Hija de INC9', 'Padre de 2', '']);
  assert.deepEqual([elegidasTexto(new Set()), elegidasTexto(new Set(['INC1'])), elegidasTexto(new Set(['INC1', 'INC2']))], ['Marca las que son del mismo problema', '1 elegida: INC1', '2 elegidas: INC1, INC2']);
});
