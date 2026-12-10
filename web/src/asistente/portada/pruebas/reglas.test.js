import { test } from 'node:test';
import assert from 'node:assert/strict';
import { envia, saludoA, sePasa } from '../ayudantes-reglas.js';

for (const [nombre, saludo] of [['Ana María López', 'Hola, Ana.'], ['  glucia ', 'Hola, glucia.'], ['Lola\tPerez', 'Hola, Lola.'], ['😀 Ana', 'Hola, 😀.'], ['a'.repeat(80), `Hola, ${'a'.repeat(80)}.`]]) {
  test(`a «${nombre.slice(0, 20)}» se le dice «${saludo.slice(0, 20)}»`, () => assert.equal(saludoA(nombre), saludo));
}

for (const [largo, si] of [[0, false], [200_000, false], [200_001, true]]) {
  test(`una pregunta de ${largo} caracteres ${si ? 'se pasa' : 'cabe'}`, () => assert.equal(sePasa('x'.repeat(largo)), si));
}

for (const [tecla, si] of [
  [{ key: 'Enter', shiftKey: false, isComposing: false }, true],
  [{ key: 'Enter', shiftKey: true, isComposing: false }, false],
  [{ key: 'Enter', shiftKey: false, isComposing: true }, false],
  [{ key: 'A', shiftKey: false, isComposing: false }, false],
  [{ key: 'a', shiftKey: false, isComposing: false }, false],
  [{ key: '', shiftKey: false, isComposing: false }, false],
]) {
  test(`${JSON.stringify(tecla)} ${si ? 'envía' : 'no envía'}`, () => assert.equal(envia(tecla), si));
}
