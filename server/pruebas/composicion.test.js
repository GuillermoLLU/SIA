import { test } from 'node:test';
import assert from 'node:assert/strict';
import { claveDe, conIdDetras, conIdYNumeros, rutaPorForma } from '../ayudantes-composicion.js';
import { RUTAS_DE_PRUEBA } from './constantes.js';

test('la clave de una ruta: el método y sus partes', () => assert.deepEqual([claveDe('GET', []), claveDe('PUT', ['INC1', 'notes', '5'])], ['GET', 'PUT INC1 notes 5']));

test('con la primera parte como id y las cifras como número', () => assert.deepEqual([conIdYNumeros(['INC1', 'draft', 'file', '12']), conIdYNumeros(['12', 'x1', '1x']), conIdYNumeros([])], [[':id', 'draft', 'file', ':n'], [':id', 'x1', '1x'], []]));

test('con la segunda parte como id', () => assert.deepEqual([conIdDetras(['rules', 'abc', 'x']), conIdDetras(['rules', 'abc'])], [['rules', ':id', 'x'], ['rules', ':id']]));

for (const [metodo, partes, ruta] of [
  ['GET', [], 'mesa'],
  ['POST', ['next'], 'siguiente'],
  ['GET', ['search'], 'buscar'],
  ['GET', ['INC1'], 'issue'],
  ['GET', ['next'], 'issue'],
  ['PUT', ['INC1', 'notes', '5'], 'nota'],
  ['GET', ['INC1', 'draft', 'file', '007'], 'imagen'],
  ['PUT', ['rules', '33333333-3333-4333-8333-333333333333'], 'regla'],
  ['DELETE', ['rules', '9'], 'borrar-regla'],
  ['GET', ['INC1', 'draft', 'file', 'x'], undefined],
  ['PUT', ['INC1', 'notes', 'abc'], undefined],
  ['POST', ['INC1'], undefined],
]) {
  test(`${metodo} /${partes.join('/')} va a ${ruta}`, () => assert.equal(rutaPorForma(RUTAS_DE_PRUEBA, metodo, partes), ruta));
}
