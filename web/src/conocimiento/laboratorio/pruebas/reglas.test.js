import { test } from 'node:test';
import assert from 'node:assert/strict';
import { etiqueta, idLimpio, listaDeFicheros, nombreDelProyecto, opcionesDeVisibilidad, plantilla } from '../ayudantes-reglas.js';
import { VISIBILIDADES } from './constantes.js';

test('la plantilla lleva el id como nombre y como título, con su cabecera', () => {
  const texto = plantilla('mi-skill');
  assert.match(texto, /^---\nname: mi-skill\ndescription: ".+"\n[\s\S]*\nenabled: true\n---\n\n# mi-skill\n/);
});

test('el id, en minúsculas y con su forma', () => {
  assert.deepEqual(['Knowledge-FAQ', 'ab', `a${'b'.repeat(63)}`, 'f_2-x'].map(idLimpio), ['knowledge-faq', 'ab', `a${'b'.repeat(63)}`, 'f_2-x']);
});

test('un id sin su forma no vale', () => {
  assert.deepEqual(['', 'a', 'a'.repeat(65), 'con espacios', '-empieza', 'x/ab', 'ab!', 'ñandú', '😀faq'].map(idLimpio), Array(9).fill(null));
});

test('la plantilla de un id vacío se queda sin nombre', () => {
  assert.match(plantilla(''), /^---\nname: \ndescription/);
});

test('sin proyectos que se vean, el nombre es el conocido o «otro proyecto»', () => {
  assert.deepEqual([nombreDelProyecto([], 'h-sga', 'Viejo'), nombreDelProyecto([], 'h-sga', null)], ['Viejo', 'otro proyecto']);
});

test('el nombre de un proyecto: el que se ve, el que ya se conocía o «otro proyecto»', () => {
  assert.deepEqual([nombreDelProyecto(VISIBILIDADES, 'h-sisu', 'Viejo'), nombreDelProyecto(VISIBILIDADES, 'h-9', 'Viejo'), nombreDelProyecto(VISIBILIDADES, 'h-9')], ['SISU', 'Viejo', 'otro proyecto']);
});

test('un nombre vacío, del proyecto o ya conocido, se queda vacío', () => {
  assert.deepEqual([nombreDelProyecto([{ id: 'h-sga', name: '' }], 'h-sga', 'Viejo'), nombreDelProyecto([], 'h-sga', ''), etiqueta([], { scope: 'h-9', scopeName: '' })], ['', '', '']);
});

test('si dos proyectos comparten id, el nombre es el del primero', () => {
  assert.equal(nombreDelProyecto([{ id: 'h-sga', name: 'Uno' }, { id: 'h-sga', name: 'Dos' }], 'h-sga'), 'Uno');
});

test('la etiqueta de una skill: su proyecto, «proyecto eliminado» o «Común»', () => {
  assert.deepEqual([{ scope: 'h-sga', scopeName: null }, { scope: 'h-9', scopeName: 'Viejo' }, { scope: 'h-9', scopeName: null }, { scope: null, scopeName: null }].map((skill) => etiqueta(VISIBILIDADES, skill)), ['SGA', 'Viejo', 'proyecto eliminado', 'Común']);
});

test('la visibilidad que se ofrece al dueño: Común y los proyectos', () => {
  assert.deepEqual(opcionesDeVisibilidad(VISIBILIDADES, null, true), { opciones: [{ value: '', label: 'Común (todos)', disabled: false }, { value: 'h-sga', label: 'SGA' }, { value: 'h-sisu', label: 'SISU' }], elegida: '' });
});

test('quien no es el dueño no puede elegir Común', () => {
  assert.equal(opcionesDeVisibilidad(VISIBILIDADES, null, false).opciones[0].disabled, true);
});

test('la visibilidad elegida es la de la skill o, si no vale, la primera que se puede', () => {
  assert.deepEqual([[null, false], ['h-sisu', false], ['h-9', false], ['h-9', true], ['h-sisu', true]].map(([actual, dueno]) => opcionesDeVisibilidad(VISIBILIDADES, actual, dueno).elegida), ['h-sga', 'h-sisu', 'h-sga', '', 'h-sisu']);
});

test('sin proyectos y sin ser el dueño, no hay ninguna que elegir', () => {
  assert.equal(opcionesDeVisibilidad([], null, false).elegida, '');
});

test('sin ficheros, la lista va vacía', () => {
  assert.deepEqual(listaDeFicheros(new Map()), []);
});

test('los ficheros, en la lista que se manda', () => {
  assert.deepEqual(listaDeFicheros(new Map([['SKILL.md', 'a'], ['b.md', 'b']])), [{ path: 'SKILL.md', content: 'a' }, { path: 'b.md', content: 'b' }]);
});
