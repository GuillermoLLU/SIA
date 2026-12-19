import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeGrupo, avisoDeVinculo, estadoDelPaso, hijasEnTexto } from '../ayudantes-reglas.js';

test('el aviso de vincular: con quién, en qué mesa y la relación que falta en Remedy', () => {
  assert.equal(avisoDeVinculo({ parent: 'INC2', holder: 'Luis', remedy: [{ parent: 'INC2', child: 'INC1' }] }), 'Vinculada a INC2 y en la mesa de Luis. Falta establecer la relación en Remedy: INC1 como hija de INC2.');
});

test('el aviso de crear un grupo: su padre, en qué mesa y las relaciones que faltan en Remedy', () => {
  assert.equal(avisoDeGrupo({ parent: 'INC1', holder: 'Ana', remedy: [{ parent: 'INC1', child: 'INC2' }, { parent: 'INC1', child: 'INC3' }] }), 'Grupo creado con INC1 de padre, en la mesa de Ana. Falta establecer las relaciones en Remedy: INC2, INC3 como hijas de INC1.');
});

test('las hijas en texto: una en singular, ninguna o varias en plural', () => {
  assert.deepEqual([hijasEnTexto(0), hijasEnTexto(1), hijasEnTexto(2), hijasEnTexto(120)], ['0 hijas', '1 hija', '2 hijas', '120 hijas']);
});

for (const [caso, args, estado] of [
  ['el paso en el que se está', [2, 2, 2, false], 'actual'],
  ['el actual, aunque ya se haya guardado', [3, 3, 3, true], 'actual'],
  ['uno ya visto, sin guardar nada', [1, 2, 2, false], 'abierto'],
  ['el último visto desde uno anterior', [2, 1, 2, false], 'abierto'],
  ['uno aún sin ver', [3, 2, 2, false], 'cerrado'],
  ['uno sin ver desde el primero', [2, 1, 1, false], 'cerrado'],
  ['uno anterior, con lo guardado', [1, 3, 3, true], 'hecho'],
  ['el 2, con lo guardado', [2, 3, 3, true], 'hecho'],
]) {
  test(`el estado del paso: ${caso}, ${estado}`, () => assert.equal(estadoDelPaso(...args), estado));
}
