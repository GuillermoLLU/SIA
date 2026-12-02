import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aBuscar, abreLaBusqueda, cuentaDe, enCirculo, posicionesDe } from '../ayudantes-reglas.js';

for (const [texto, buscado, posiciones] of [
  ['Hola, hola y HOLA', 'hola', [[0, 4], [6, 10], [13, 17]]],
  ['hola', 'HOLA', [[0, 4]]],
  ['aaaa', 'aa', [[0, 2], [2, 4]]],
  ['a.b a+b', '.', [[1, 2]]],
  ['f(x) [y] {z} a|b ^$ \\ *?', '(x) [y] {z} a|b ^$ \\ *?', [[1, 24]]],
  ['İstanbul abc', 'abc', [[9, 12]]],
  ['İstanbul ABC', 'abc', [[9, 12]]],
  ['İİ istanbul', 'İST', [[3, 6]]],
  ['abc İ', 'İ', [[4, 5]]],
  ['abi', 'abİ', [[0, 3]]],
  ['i\u0307', 'İ', [[0, 1]]],
  ['İ', 'i\u0307', []],
  ['uno 😀 dos 😀', '😀', [[4, 6], [11, 13]]],
  ['ß abc', 'abc', [[2, 5]]],
  ['ss', 'ß', []],
  ['ǅ Ω', 'ω', [[2, 3]]],
  ['nada', 'x', []],
  ['nada', 'lorem ipsum '.repeat(30_000), []],
  ['xx'.repeat(3), 'x', [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]]],
  ['', 'x', []],
]) {
  test(`«${buscado.slice(0, 30)}» en «${texto}» está en ${JSON.stringify(posiciones)}`, () => assert.deepEqual(posicionesDe(texto, buscado).map(({ desde, hasta }) => [desde, hasta]), posiciones));
}

for (const [indice, total, queda] of [[0, 3, 0], [2, 3, 2], [3, 3, 0], [-1, 3, 2], [0, 0, -1], [0, 1, 0], [1, 1, 0], [-1, 1, 0]]) {
  test(`el ${indice} de ${total} en círculo es el ${queda}`, () => assert.equal(enCirculo(indice, total), queda));
}

for (const [buscado, indice, total, texto] of [['a', 0, 3, '1/3'], ['a', 2, 3, '3/3'], ['a', -1, 0, 'Nada'], ['', -1, 0, ''], ['', 0, 3, '']]) {
  test(`buscando «${buscado}», el ${indice} de ${total} se cuenta «${texto}»`, () => assert.equal(cuentaDe({ buscado, indice, total }), texto));
}

for (const [tecla, abre] of [
  [{ metaKey: true, ctrlKey: false, altKey: false, key: 'f' }, true],
  [{ metaKey: false, ctrlKey: true, altKey: false, key: 'F' }, true],
  [{ metaKey: false, ctrlKey: false, altKey: false, key: 'f' }, false],
  [{ metaKey: true, ctrlKey: false, altKey: true, key: 'f' }, false],
  [{ metaKey: true, ctrlKey: false, altKey: false, key: 'g' }, false],
  [{ metaKey: true, ctrlKey: false, altKey: false, key: '' }, false],
]) {
  test(`${JSON.stringify(tecla)} ${abre ? 'abre' : 'no abre'} la búsqueda`, () => assert.equal(abreLaBusqueda(tecla), abre));
}

for (const [seleccion, escrito, buscado] of [[' hola ', 'antes', 'hola'], ['', 'antes', 'antes'], ['  ', 'antes', 'antes'], ['dos\nlíneas', 'antes', 'antes'], ['a'.repeat(300), '', 'a'.repeat(300)]]) {
  test(`con ${JSON.stringify(seleccion.slice(0, 12))} seleccionado y «${escrito}» escrito se busca ${JSON.stringify(buscado.slice(0, 12))}`, () => assert.equal(aBuscar(seleccion, escrito), buscado));
}
