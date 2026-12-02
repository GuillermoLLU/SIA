import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nombreDeAdjunto, problemaDelAdjunto } from '../ayudantes.js';
import { HOLA } from './constantes.js';

for (const [nombre, turno, esperado] of [
  ['Captura de pantalla.PNG', 3, '3-Captura_de_pantalla.png'],
  ['informe ñ 😀.pdf', 1, '1-informe_____.pdf'],
  ['../../etc/passwd', 1, '1-passwd.bin'],
  ['a;b@c.txt', 1, '1-a_b_c.txt'],
  ['aAzZ09-_.a0Z9', 1, '1-aAzZ09-_.a0z9'],
  ['`{@[:;a.`{@[:', 1, '1-______a.bin'],
  ['', 2, '2-adjunto.bin'],
  ['.gitignore', 2, '2-_gitignore.bin'],
  ['sin-extension', 4, '4-sin-extension.bin'],
  ['acaba en punto.', 4, '4-acaba_en_punto.bin'],
  ['a.ñ', 4, '4-a.bin'],
  ['a.b.C9-z', 4, '4-a_b.c9z'],
  ['A_z-09.TXT', 1234567, '1234567-A_z-09.txt'],
  [`${'a'.repeat(40)}.jpg`, 5, `5-${'a'.repeat(40)}.jpg`],
  [`${'a'.repeat(41)}.jpg`, 5, `5-${'a'.repeat(40)}.jpg`],
]) {
  test(`${JSON.stringify(nombre.slice(0, 30))} (${nombre.length}) se guarda como ${esperado.slice(0, 30)}`, () => assert.equal(nombreDeAdjunto(nombre, turno), esperado));
}

for (const [caso, cuerpo] of [
  ['con nombre', { name: 'a.txt', data: HOLA }],
  ['sin nombre', { data: HOLA }],
  ['con el nombre vacío', { name: '', data: HOLA }],
  ['con un nombre de 200', { name: 'a'.repeat(200), data: HOLA }],
  ['con el contenido mínimo', { data: 'YQ==' }],
  ['con un relleno', { data: 'YWE=' }],
  ['sin relleno', { data: 'AZaz' }],
  ['con símbolos', { data: '09+/' }],
  ['con los extremos del alfabeto', { data: 'AZazAZaz' }],
]) {
  test(`un adjunto ${caso} vale`, () => assert.equal(problemaDelAdjunto(cuerpo), null));
}

for (const nombre of ['a'.repeat(201), 7, null, ['a'], {}]) {
  test(`el nombre ${JSON.stringify(nombre).slice(0, 20)} (${typeof nombre}) no vale`, () => assert.equal(problemaDelAdjunto({ name: nombre, data: HOLA }), 'El nombre del fichero no vale: es un texto de hasta 200 caracteres.'));
}

for (const contenido of ['', undefined, null, 0, false]) {
  test(`con ${JSON.stringify(contenido)} el fichero está vacío`, () => assert.equal(problemaDelAdjunto({ data: contenido }), 'El fichero está vacío.'));
}

for (const contenido of ['YQ=', 'YQ', 'aa`a', 'aa{a', 'aa@a', 'aa[a', 'aa:a', 'aa.a', 'Y===', 'YQ==YQ==', 'a b=', 'ñaaa', 'aa-_', '=YWE', 'YWE=\n', '\nYWE', 7, ['YQ=='], { length: 4 }]) {
  test(`el contenido ${JSON.stringify(contenido)} no ha llegado bien`, () => assert.equal(problemaDelAdjunto({ data: contenido }), 'El fichero no ha llegado bien.'));
}
