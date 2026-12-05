import { test } from 'node:test';
import assert from 'node:assert/strict';
import { borradorDe, colocarCriterio, conCriterio, disponibles, etiquetaDe, guardarApagado, hayCambios, puestoEn, sinCriterio } from '../ayudantes-reglas.js';
import { CATALOGO, MITADES, URGENCIAS } from './constantes.js';

test('añadir un criterio lo pone al final y no lo repite; quitarlo lo saca; sin tocar la regla de partida', () => {
  const regla = { id: null, name: 'R', criteria: ['recent', 'prio'] };
  assert.deepEqual(conCriterio(regla, 'age'), { id: null, name: 'R', criteria: ['recent', 'prio', 'age'] });
  assert.equal(conCriterio(regla, 'prio'), regla);
  assert.deepEqual(sinCriterio(regla, 'recent'), { id: null, name: 'R', criteria: ['prio'] });
  assert.deepEqual(regla.criteria, ['recent', 'prio']);
});

test('colocar un criterio en un puesto, venga de fuera o de dentro; fuera de rango, a un extremo', () => {
  const regla = { name: 'R', criteria: ['a', 'b'] };
  assert.deepEqual(colocarCriterio(regla, 'c', 0), { name: 'R', criteria: ['c', 'a', 'b'] });
  assert.deepEqual(colocarCriterio(regla, 'c', 1).criteria, ['a', 'c', 'b']);
  assert.deepEqual(colocarCriterio(regla, 'c', 2).criteria, ['a', 'b', 'c']);
  assert.deepEqual(colocarCriterio(regla, 'c', 9).criteria, ['a', 'b', 'c']);
  assert.deepEqual(colocarCriterio(regla, 'b', 0).criteria, ['b', 'a']);
  assert.deepEqual(colocarCriterio(regla, 'a', 1).criteria, ['b', 'a']);
  assert.deepEqual(colocarCriterio(regla, 'b', -3).criteria, ['b', 'a']);
  assert.deepEqual(regla.criteria, ['a', 'b']);
});

test('en una regla vacía, colocar un criterio lo deja solo, sea cual sea el puesto, sin tocar la de partida', () => {
  const vacia = { id: null, name: '', criteria: [] };
  assert.deepEqual([0, 3, -1].map((puesto) => colocarCriterio(vacia, 'age', puesto)), [{ id: null, name: '', criteria: ['age'] }, { id: null, name: '', criteria: ['age'] }, { id: null, name: '', criteria: ['age'] }]);
  assert.deepEqual(vacia.criteria, []);
});

test('lo disponible es lo del catálogo que no está en la regla; la etiqueta, la del catálogo o, si no está, su id', () => {
  assert.deepEqual(disponibles(CATALOGO, { criteria: ['prio'] }).map((criterio) => criterio.id), ['recent', 'age']);
  assert.deepEqual(disponibles(CATALOGO, { criteria: [] }), CATALOGO);
  assert.equal(etiquetaDe(CATALOGO, 'prio'), 'Priorizadas');
  assert.equal(etiquetaDe(CATALOGO, 'sga'), 'sga');
  assert.equal(etiquetaDe([{ id: 'x', label: '' }], 'x'), 'x');
});

test('el borrador de una regla de la base: su id, su nombre y una copia de sus criterios', () => {
  const borrador = borradorDe(URGENCIAS);
  assert.deepEqual(borrador, { id: 'u1', name: 'Urgencias <b>', criteria: ['age'] });
  assert.notEqual(borrador.criteria, URGENCIAS.criteria);
});

test('una regla nueva tiene cambios en cuanto lleva nombre (no solo espacios) o algún criterio', () => {
  assert.equal(hayCambios(null, { name: '', criteria: [] }), false);
  assert.equal(hayCambios(null, { name: '   ', criteria: [] }), false);
  assert.equal(hayCambios(null, { name: ' a ', criteria: [] }), true);
  assert.equal(hayCambios(null, { name: '', criteria: ['age'] }), true);
});

test('una guardada, si su nombre o sus criterios, también su orden, ya no son los suyos', () => {
  const regla = { id: 'r', label: 'R', criteria: ['a', 'b'] };
  assert.equal(hayCambios(regla, { id: 'r', name: 'R', criteria: ['a', 'b'] }), false);
  assert.equal(hayCambios(regla, { id: 'r', name: 'R ', criteria: ['a', 'b'] }), true);
  assert.equal(hayCambios(regla, { id: 'r', name: 'R', criteria: ['b', 'a'] }), true);
  assert.equal(hayCambios(regla, { id: 'r', name: 'R', criteria: ['a'] }), true);
});

test('guardar se apaga mientras guarda y, en una guardada, sin cambios; en una nueva, nunca por estar vacía', () => {
  assert.equal(guardarApagado({ actual: null, ocupado: false }, false), false);
  assert.equal(guardarApagado({ actual: null, ocupado: true }, true), true);
  assert.equal(guardarApagado({ actual: URGENCIAS, ocupado: false }, false), true);
  assert.equal(guardarApagado({ actual: URGENCIAS, ocupado: false }, true), false);
  assert.equal(guardarApagado({ actual: URGENCIAS, ocupado: true }, true), true);
});

test('el puesto al soltar es el del primer criterio cuya mitad queda por debajo; si no hay, al final', () => {
  assert.equal(puestoEn(MITADES, 0), 0);
  assert.equal(puestoEn(MITADES, 15), 1);
  assert.equal(puestoEn(MITADES, 54), 1);
  assert.equal(puestoEn(MITADES, 95), 3);
  assert.equal(puestoEn([], 10), 0);
});
