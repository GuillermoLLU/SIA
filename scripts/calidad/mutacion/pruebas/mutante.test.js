import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aplicar, resumen } from '../mutante.js';

test('cambia lo que busca, que sale una sola vez', () => {
  assert.equal(aplicar('a + b', { busca: '+', cambia: '-' }), 'a - b');
});

test('lo que cambia se escribe tal cual, aunque lleve signos de sustitución', () => {
  assert.equal(aplicar('a + b', { busca: '+', cambia: '$&$1' }), 'a $&$1 b');
});

test('un mutante puede quitar lo que busca', () => {
  assert.equal(aplicar('!a', { busca: '!', cambia: '' }), 'a');
});

test('si lo que busca no sale, se rechaza', () => {
  assert.throws(() => aplicar('', { busca: '+', cambia: '-' }), { message: '«+» sale 0 veces: un mutante cambia algo que sale una sola vez.' });
});

test('si lo que busca sale más de una vez, se rechaza', () => {
  assert.throws(() => aplicar('a + b + c', { busca: '+', cambia: '-' }), { message: '«+» sale 2 veces: un mutante cambia algo que sale una sola vez.' });
});

test('el resumen cuenta los cazados y dice los vivos', () => {
  assert.deepEqual(resumen('f', [{ fichero: '../a.js', busca: '+', cambia: '-' }], 3), ['f: 2 de 3 mutantes cazados', '  vivo: ../a.js: + → -']);
});

test('sin vivos, el resumen es una línea', () => {
  assert.deepEqual(resumen('f', [], 0), ['f: 0 de 0 mutantes cazados']);
});

test('con los saltos de línea del fichero: si usa CRLF, los del mutante también; si no, tal cual', () => {
  assert.equal(aplicar('a\r\n  || b', { busca: 'a\n  || ', cambia: 'x\ny' }), 'x\r\nyb');
  assert.equal(aplicar('a\n  || b', { busca: 'a\n  || ', cambia: '' }), 'b');
  assert.equal(aplicar('a\r\nb', { busca: 'a\r\n', cambia: '' }), 'b');
  assert.throws(() => aplicar('a\r\nb', { busca: 'c\n', cambia: '' }), { message: '«c\n» sale 0 veces: un mutante cambia algo que sale una sola vez.' });
});
