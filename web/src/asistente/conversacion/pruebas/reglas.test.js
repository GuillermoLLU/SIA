import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esOrden, esperaRespuesta, estaAlFinal, localDe, sePasa, sinEco, soloElAviso } from '../ayudantes-reglas.js';

for (const [largo, si] of [[0, false], [200_000, false], [200_001, true]]) {
  test(`un mensaje de ${largo} caracteres ${si ? 'se pasa' : 'cabe'}`, () => assert.equal(sePasa('x'.repeat(largo)), si));
}

for (const [texto, si] of [['/model sol', true], [' /effort  high ', true], ['/model', false], ['/model a b', false], ['/modelo x', false], ['di /model x', false], ['', false]]) {
  test(`«${texto}» ${si ? 'es' : 'no es'} una orden al chat`, () => assert.equal(esOrden(texto), si));
}

for (const [scrollHeight, scrollTop, clientHeight, si] of [[1000, 500, 500, true], [1000, 421, 500, true], [1000, 420, 500, false], [1000, 0, 500, false], [400, 0, 500, true], [0, 0, 0, true]]) {
  test(`con ${scrollTop} de ${scrollHeight} y ${clientHeight} a la vista ${si ? 'se está' : 'no se está'} al final`, () => assert.equal(estaAlFinal({ scrollHeight, scrollTop, clientHeight }), si));
}

test('lo recién enviado es de la persona, suyo y de cuándo se envió', () => assert.deepEqual(localDe('hola', 3, 1000), { kind: 'user', id: 'local:3', text: 'hola', local: true, enviadoEn: 1000 }));

for (const [enviados, eco, quedan] of [
  [['uno'], 'uno', []],
  [['uno', 'dos'], 'uno', ['dos']],
  [['uno', 'dos'], 'dos', ['uno']],
  [['uno', 'dos', 'tres'], 'dos', ['uno', 'tres']],
  [['uno', 'dos', 'tres'], 'uno\ndos', ['tres']],
  [['uno', 'dos', 'tres'], 'dos\ntres', ['uno']],
  [['uno', 'dos', 'tres'], 'uno\ndos\ntres', []],
  [['uno', 'dos', 'tres'], 'uno\ntres', ['uno', 'dos', 'tres']],
  [['uno', 'uno'], 'uno', ['uno']],
  [['  hola '], 'hola', []],
  [['hola'], ' hola\n', []],
  [['uno', 'dos'], 'unodos', ['uno', 'dos']],
  [['uno'], 'otro', ['uno']],
  [['uno'], '', ['uno']],
  [[], 'uno', []],
]) {
  test(`enviado ${JSON.stringify(enviados)}, con el eco ${JSON.stringify(eco)} queda ${JSON.stringify(quedan)}`, () => {
    const locales = enviados.map((texto, turno) => localDe(texto, turno, 1000));
    assert.deepEqual(sinEco(locales, [{ kind: 'text', text: 'uno' }, { kind: 'zeta', text: 'dos' }, { kind: 'user', text: eco }], 2000).map(({ text }) => text), quedan);
  });
}

for (const [ahora, quedan] of [[1000, 1], [120_999, 1], [121_000, 0]]) {
  test(`sin eco, lo enviado a los 1000 sigue a los ${ahora}: ${quedan}`, () => assert.equal(sinEco([localDe('uno', 1, 1000)], [], ahora).length, quedan));
}

test('de dos iguales, el eco quita el primero', () => assert.deepEqual(sinEco([localDe('uno', 1, 0), localDe('uno', 2, 0)], [{ kind: 'user', text: 'uno' }], 1).map(({ id }) => id), ['local:2']));

test('los ecos se quitan en el orden en que llegan', () => {
  assert.deepEqual(sinEco(['a', 'b', 'a'].map((texto, turno) => localDe(texto, turno, 0)), [{ kind: 'user', text: 'a' }, { kind: 'user', text: 'a\nb' }], 1).map(({ text }) => text), ['b', 'a']);
});

test('cada eco quita lo suyo', () => {
  assert.deepEqual(sinEco(['uno', 'dos', 'tres'].map((texto, turno) => localDe(texto, turno, 0)), [{ kind: 'user', text: 'tres' }, { kind: 'user', text: 'uno' }], 1).map(({ text }) => text), ['dos']);
});

for (const [fila, si] of [[{ tipo: 'pregunta', hecha: false }, true], [{ tipo: 'pregunta', hecha: true }, false], [{ tipo: 'plan', hecha: false }, false], [{ tipo: 'texto' }, false]]) {
  test(`${JSON.stringify(fila)} ${si ? 'espera' : 'no espera'} respuesta`, () => assert.equal(esperaRespuesta(fila), si));
}

for (const [tipos, si] of [[['sin-sesion'], true], [['texto'], false], [['mio'], false], [['sin-sesion', 'sin-sesion'], false], [['texto', 'sin-sesion'], false], [[], false]]) {
  test(`con ${JSON.stringify(tipos)} ${si ? 'solo está' : 'no está solo'} el aviso`, () => assert.equal(soloElAviso(tipos.map((tipo) => ({ tipo }))), si));
}
