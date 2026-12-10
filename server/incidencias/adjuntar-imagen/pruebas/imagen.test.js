import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contenidoDe, esImagen, imagenDe, nombreDe, tipoDe } from '../ayudantes.js';
import { PNG } from '../../compartido/pruebas/constantes.js';
import { IMAGENES_DE_VERDAD, NO_IMAGENES, TEXTO } from './constantes.js';

test('una imagen: su nombre, su tipo y lo que pesa en bytes', () => assert.deepEqual(imagenDe({ name: ' captura.png ', type: 'image/png', data: PNG }), { name: 'captura.png', type: 'image/png', data: Buffer.from(PNG, 'base64') }));

for (const [nombre, queda] of [['a/b\\c.png', 'a_b_c.png'], [`${'x'.repeat(196)}.png`, `${'x'.repeat(196)}.png`], [`${'x'.repeat(197)}.png`, `${'x'.repeat(197)}.pn`], [7, '7'], [0, '0']]) {
  test(`el nombre ${JSON.stringify(nombre).slice(0, 20)} queda como ${queda.slice(0, 20)}`, () => assert.equal(nombreDe({ name: nombre, data: PNG }), queda));
}

for (const [caso, cuerpo, error] of [
  ['sin nombre', { data: PNG }, 'Falta el archivo.'],
  ['con un nombre en blanco', { name: '   ', data: PNG }, 'Falta el archivo.'],
  ['sin contenido', { name: 'a.png' }, 'Falta el archivo.'],
  ['con un contenido vacío', { name: 'a.png', data: '' }, 'Falta el archivo.'],
  ['con un contenido que no es texto', { name: 'a.png', data: 7 }, 'Falta el archivo.'],
  ['con un carácter de control', { name: 'a\u0007.png', data: PNG }, 'El nombre del archivo tiene caracteres ocultos: cámbialo.'],
  ['con un carácter que da la vuelta al texto', { name: 'gnp.‮exe', data: PNG }, 'El nombre del archivo tiene caracteres ocultos: cámbialo.'],
  ['ejecutable', { name: 'foto.EXE', data: PNG }, 'Ese tipo de archivo no se puede adjuntar: es un ejecutable.'],
  ['un script', { name: 'a.ps1', data: PNG }, 'Ese tipo de archivo no se puede adjuntar: es un ejecutable.'],
]) {
  test(`un archivo ${caso} no se adjunta`, () => assert.throws(() => nombreDe(cuerpo), { status: 400, message: error }));
}

for (const nombre of ['a.exe.png', 'exe', 'a.jsx', 'a.reg.txt']) {
  test(`«${nombre}» no es un ejecutable`, () => assert.equal(nombreDe({ name: nombre, data: PNG }), nombre));
}

for (const [texto, error] of [['YQ=', 'El archivo no ha llegado bien.'], ['aa`a', 'El archivo no ha llegado bien.'], ['a b=', 'El archivo no ha llegado bien.'], ['====', 'El archivo no ha llegado bien.']]) {
  test(`el contenido ${JSON.stringify(texto)}: ${error}`, () => assert.throws(() => contenidoDe(texto), { status: 400, message: error }));
}

test('hasta 15 MB se adjunta; con un byte más, no', () => {
  assert.equal(contenidoDe(Buffer.alloc(15 * 1024 * 1024).toString('base64')).length, 15 * 1024 * 1024);
  assert.throws(() => contenidoDe(Buffer.alloc(15 * 1024 * 1024 + 1).toString('base64')), { status: 400, message: 'El adjunto pasa de 15 MB: elige otro más pequeño.' });
});

for (const [tipo, queda] of [['image/png', 'image/png'], ['image/svg+xml', 'image/svg+xml'], [`image/${'x'.repeat(200)}`, `image/${'x'.repeat(94)}`]]) {
  test(`el tipo ${tipo.slice(0, 20)} es una imagen`, () => assert.equal(tipoDe(tipo), queda));
}

for (const tipo of ['application/pdf', 'ximage/png', 'image', 'image/', ' image/png', 7, undefined, 'image/png;x=1']) {
  test(`el tipo ${JSON.stringify(tipo)} no es una imagen`, () => assert.throws(() => tipoDe(tipo), { status: 400, message: 'Solo se adjuntan imágenes.' }));
}

for (const cuerpo of [null, [], 'texto']) {
  test(`${JSON.stringify(cuerpo)} no trae archivo`, () => assert.throws(() => imagenDe(cuerpo), { status: 400, message: 'Falta el archivo.' }));
}

for (const [formato, datos] of IMAGENES_DE_VERDAD) {
  test(`${formato} es una imagen de verdad`, () => assert.equal(esImagen(datos), true));
}

for (const [caso, datos] of NO_IMAGENES) {
  test(`${caso} no es una imagen, diga lo que diga su tipo`, () => assert.equal(esImagen(datos), false));
}

test('un texto con nombre y tipo de imagen se rechaza por lo que lleva dentro', () => assert.throws(() => imagenDe({ name: 'rota.png', type: 'image/png', data: TEXTO }), { status: 400, message: 'Ese archivo no es una imagen.' }));

test('lo que no es una imagen por su tipo se rechaza antes de mirar dentro', () => assert.throws(() => imagenDe({ name: 'a.pdf', type: 'application/pdf', data: TEXTO }), { status: 400, message: 'Solo se adjuntan imágenes.' }));
