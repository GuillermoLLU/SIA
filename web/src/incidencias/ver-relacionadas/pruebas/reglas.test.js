import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actoDeMasHijas, centroDe, conAntecedentes, conHijas, estadoDe, papelDeLaRaiz, sePuedeAbrir, sePuedeQuitar, vaSola } from '../ayudantes-reglas.js';

test('el estado de un nodo: su nombre, tal cual si no se conoce, y fuera de la foto si no está', () => {
  assert.deepEqual([
    estadoDe({ status: 'IN_PROGRESS', inPhoto: true }),
    estadoDe({ status: 'CLOSED', inPhoto: true }),
    estadoDe({ status: 'RARO', inPhoto: true }),
    estadoDe({ status: null, inPhoto: false }),
  ], ['En curso', 'Cerrada', 'RARO', 'Fuera de la foto']);
});

test('el centro de un nodo, o una raya si no lo tiene', () => {
  assert.deepEqual([centroDe({ center: '100537' }), centroDe({ center: '' }), centroDe({ center: null })], ['100537', '—', '—']);
});

const FAMILIA = { parent: { id: 'INC1' }, children: [] };

for (const [caso, id, hija, puede] of [
  ['la padre, una hija de SIA', 'INC1', { id: 'INC2', source: 'sia' }, true],
  ['la hija, su propia relación de SIA', 'INC2', { id: 'INC2', source: 'sia' }, true],
  ['una hermana, la de otra', 'INC3', { id: 'INC2', source: 'sia' }, false],
  ['la padre, una hija de Remedy', 'INC1', { id: 'INC2', source: 'remedy' }, true],
  ['la hija, su relación de Remedy', 'INC2', { id: 'INC2', source: 'remedy' }, true],
  ['una hermana, la de Remedy de otra', 'INC3', { id: 'INC2', source: 'remedy' }, false],
]) {
  test(`quitar desde ${caso}: ${puede ? 'sí' : 'no'}`, () => assert.equal(sePuedeQuitar(id, FAMILIA, hija), puede));
}

test('el papel de la raíz: padre si tiene hijas; sola si no', () => assert.deepEqual([papelDeLaRaiz({ children: [{}] }), papelDeLaRaiz({ children: [{}, {}] }), papelDeLaRaiz({ children: [] })], ['padre', 'padre', 'sola']));

test('se abre con doble clic otra incidencia de la familia que está en la foto; ni la que tratas ni una fuera de la foto', () => assert.deepEqual([
  sePuedeAbrir({ id: 'INC2', inPhoto: true }, 'INC1'),
  sePuedeAbrir({ id: 'INC1', inPhoto: true }, 'INC1'),
  sePuedeAbrir({ id: 'INC2', inPhoto: false }, 'INC1'),
  sePuedeAbrir({ id: 'INC2', inPhoto: true }, ''),
], [true, false, false, true]));

test('va sola, con la caja + grande, sin familia y si es tuya; con familia o sin ser tuya, no', () => assert.deepEqual([vaSola(null, true), vaSola(null, false), vaSola({ children: [] }, true)], [true, false, false]));

test('hay fila de hijas si tiene alguna o si es tuya, para la caja +', () => assert.deepEqual([conHijas({ children: [{}] }, false), conHijas({ children: [{}, {}] }, false), conHijas({ children: [] }, false), conHijas({ children: [] }, true)], [true, true, false, true]));

test('hay rama de antecedentes si tiene alguno o si es tuya, para la caja +', () => assert.deepEqual([conAntecedentes({ backgrounds: [{}] }, false), conAntecedentes({ backgrounds: [] }, false), conAntecedentes({ backgrounds: [] }, true)], [true, false, true]));

test('la caja + de las hijas añade al grupo si ya tiene hijas y, sin ninguna, busca relaciones', () => assert.deepEqual([actoDeMasHijas({ children: [{}] }), actoDeMasHijas({ children: [{}, {}] }), actoDeMasHijas({ children: [] })], ['recurrence-add', 'recurrence-add', 'recurrence']));
