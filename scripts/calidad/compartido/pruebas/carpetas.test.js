import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarCarpetas } from '../carpetas.js';
import { carpetasNumeradas, fuera, noExiste, noValida, proyectoCon } from './ayudantes.js';
import { LARGA } from './constantes.js';

test('normaliza una carpeta válida, sin la barra final', (t) => {
  assert.deepEqual(validarCarpetas(['mi_carpeta-1.0/sub/'], proyectoCon(t, { carpetas: ['mi_carpeta-1.0/sub'] })), ['mi_carpeta-1.0/sub']);
});

test('acepta la barra invertida de Windows', (t) => {
  assert.deepEqual(validarCarpetas(['mi_carpeta-1.0\\sub'], proyectoCon(t, { carpetas: ['mi_carpeta-1.0/sub'] })), ['mi_carpeta-1.0/sub']);
});

test('quita los «./» del principio', (t) => {
  assert.deepEqual(validarCarpetas(['./a'], proyectoCon(t, { carpetas: ['a'] })), ['a']);
});

test('sin carpetas devuelve una lista vacía', (t) => {
  assert.deepEqual(validarCarpetas([], proyectoCon(t)), []);
});

test('mínimo: un nombre de un carácter', (t) => {
  assert.deepEqual(validarCarpetas(['a'], proyectoCon(t, { carpetas: ['a'] })), ['a']);
});

test('máximo: 200 carpetas', (t) => {
  const carpetas = carpetasNumeradas(200);
  assert.deepEqual(validarCarpetas(carpetas, proyectoCon(t, { carpetas })), carpetas);
});

test('máximo: una ruta de 200 caracteres', (t) => {
  assert.equal(LARGA.length, 200);
  assert.deepEqual(validarCarpetas([LARGA], proyectoCon(t, { carpetas: [LARGA] })), [LARGA]);
});

test('rechaza más de 200 carpetas', (t) => {
  const carpetas = carpetasNumeradas(201);
  assert.throws(() => validarCarpetas(carpetas, proyectoCon(t, { carpetas })), { message: 'Como mucho 200 carpetas.' });
});

test('rechaza una ruta de más de 200 caracteres', (t) => {
  assert.throws(() => validarCarpetas([`${LARGA}z`], proyectoCon(t)), { message: noValida(`${LARGA}z`) });
});

test('rechaza una carpeta vacía', (t) => {
  assert.throws(() => validarCarpetas([''], proyectoCon(t)), { message: noValida('') });
});

for (const carpeta of ['a/*', '*a', 'a b', 'C:\\a', 'ñ']) {
  test(`rechaza caracteres que no admite: ${carpeta}`, (t) => {
    assert.throws(() => validarCarpetas([carpeta], proyectoCon(t, { carpetas: ['a'] })), { message: noValida(carpeta) });
  });
}

for (const carpeta of ['/a', '\\a', '.', './', '..', '../a', 'a/../..']) {
  test(`rechaza lo que queda fuera del proyecto: ${carpeta}`, (t) => {
    assert.throws(() => validarCarpetas([carpeta], proyectoCon(t, { carpetas: ['a'] })), { message: fuera(carpeta) });
  });
}

test('rechaza una carpeta que no existe', (t) => {
  assert.throws(() => validarCarpetas(['no-esta'], proyectoCon(t)), { message: noExiste('no-esta') });
});

test('rechaza un fichero', (t) => {
  assert.throws(() => validarCarpetas(['fichero.txt'], proyectoCon(t, { ficheros: { 'fichero.txt': '' } })), { message: noExiste('fichero.txt') });
});

test('valida cada carpeta de la lista', (t) => {
  assert.throws(() => validarCarpetas(['a', 'no-esta'], proyectoCon(t, { carpetas: ['a'] })), { message: noExiste('no-esta') });
});
