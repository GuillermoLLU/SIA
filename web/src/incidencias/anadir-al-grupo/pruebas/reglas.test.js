import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeAnadir, estadoDelPaso, hijasEnTexto } from '../ayudantes-reglas.js';

for (const [caso, args, estado] of [
  ['el paso en el que se está', [2, 2, 2, false], 'actual'],
  ['el 1, que ya está hecho al estar en un grupo', [1, 2, 2, false], 'hecho'],
  ['el 1, también con lo guardado', [1, 3, 3, true], 'hecho'],
  ['el 2, tras añadir', [2, 3, 3, true], 'hecho'],
  ['el 2, tras seguir sin añadir', [2, 3, 3, false], 'abierto'],
  ['el 3, aún sin ver', [3, 2, 2, false], 'cerrado'],
  ['el 3, ya visto, desde el 2', [3, 2, 3, false], 'abierto'],
  ['el 3, aún sin ver, con lo guardado', [3, 2, 2, true], 'cerrado'],
]) {
  test(`el estado del paso: ${caso}, ${estado}`, () => assert.equal(estadoDelPaso(...args), estado));
}

test('el aviso de añadir al grupo: cuántas, en singular o plural, en qué mesa y las relaciones que faltan en Remedy', () => {
  assert.deepEqual([avisoDeAnadir({ added: ['INC3'], holder: 'Luis', remedy: [{ parent: 'INC2', child: 'INC3' }] }), avisoDeAnadir({ added: ['INC3', 'INC4'], holder: 'Ana', remedy: [{ parent: 'INC2', child: 'INC3' }, { parent: 'INC2', child: 'INC4' }] })], [
    'Añadida 1 incidencia al grupo, en la mesa de Luis. Falta establecer la relación en Remedy: INC3 como hija de INC2.',
    'Añadidas 2 incidencias al grupo, en la mesa de Ana. Falta establecer las relaciones en Remedy: INC3, INC4 como hijas de INC2.',
  ]);
});

test('las hijas en texto: una en singular, ninguna o varias en plural', () => {
  assert.deepEqual([hijasEnTexto(0), hijasEnTexto(1), hijasEnTexto(2), hijasEnTexto(120)], ['0 hijas', '1 hija', '2 hijas', '120 hijas']);
});
