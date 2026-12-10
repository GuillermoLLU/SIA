import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esImagen, sinCabecera } from '../ayudantes-reglas.js';

for (const nombre of ['a.png', 'a.JPG', 'a.jpeg', 'a.gif', 'a.webp', 'a.bmp', 'a.svg', 'a.heic', '1-a.avif']) {
  test(`«${nombre}» es una imagen`, () => assert.equal(esImagen(nombre), true));
}

for (const nombre of ['', 'png', 'a.pdf', 'a.png.txt', 'a.pngx', 'a.jpg ']) {
  test(`«${nombre}» no es una imagen`, () => assert.equal(esImagen(nombre), false));
}

for (const [dataUrl, contenido] of [['data:text/plain;base64,aG9sYQ==', 'aG9sYQ=='], ['data:application/octet-stream;base64,', ''], ['data:', 'data:'], ['', '']]) {
  test(`«${dataUrl}» sin cabecera es «${contenido}»`, () => assert.equal(sinCabecera(dataUrl), contenido));
}
