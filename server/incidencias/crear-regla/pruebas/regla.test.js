import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemaDeLaRegla, problemaDeLosCriterios, problemaDelNombre } from '../ayudantes-regla.js';

for (const [nombre, problema] of [['Urgencias', null], [` ${'x'.repeat(60)} `, null], ['x'.repeat(61), 'El nombre no puede pasar de 60 caracteres.'], ['  ', 'Ponle un nombre a la regla.'], ['', 'Ponle un nombre a la regla.'], [undefined, 'Ponle un nombre a la regla.'], [7, 'Ponle un nombre a la regla.']]) {
  test(`el nombre ${JSON.stringify(nombre)?.slice(0, 20)}: ${problema ?? 'vale'}`, () => assert.equal(problemaDelNombre(nombre), problema));
}

for (const [criterios, problema] of [[['severity', 'age'], null], [['sga'], null], [[], 'Añade al menos un criterio.'], [undefined, 'Añade al menos un criterio.'], ['age', 'Añade al menos un criterio.'], [['nope'], 'Hay un criterio que no existe.'], [['age', 'nope'], 'Hay un criterio que no existe.'], [['age', 'age'], 'Un criterio no se repite.']]) {
  test(`los criterios ${JSON.stringify(criterios)}: ${problema ?? 'valen'}`, () => assert.equal(problemaDeLosCriterios(criterios), problema));
}

test('una regla: primero el nombre y después los criterios', () => assert.deepEqual([problemaDeLaRegla({ name: '', criteria: [] }), problemaDeLaRegla({ name: 'x', criteria: [] }), problemaDeLaRegla({ name: 'x', criteria: ['age'] })], ['Ponle un nombre a la regla.', 'Añade al menos un criterio.', null]));
