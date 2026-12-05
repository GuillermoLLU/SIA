import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esImagen, resumenDe, sinTurno, urlDe } from '../ayudantes-reglas.js';

for (const nombre of ['a.png', 'a.JPG', 'a.jpeg', 'a.gif', 'a.webp', 'a.bmp', 'a.svg', 'a.heic', '1-a.avif']) {
  test(`«${nombre}» es una imagen`, () => assert.equal(esImagen(nombre), true));
}

for (const nombre of ['', 'png', 'a.pdf', 'a.png.txt', 'a.pngx']) {
  test(`«${nombre}» no es una imagen`, () => assert.equal(esImagen(nombre), false));
}

for (const [nombre, limpio] of [['1-foto.png', 'foto.png'], ['12-3-a.png', '3-a.png'], ['foto.png', 'foto.png'], ['-foto', '-foto'], ['foto1-b.png', 'foto1-b.png'], ['', '']]) {
  test(`«${nombre}» sin su turno es «${limpio}»`, () => assert.equal(sinTurno(nombre), limpio));
}

for (const [resumenes, resumen] of [[['Leyó a', 'Buscó b'], '2 pasos · Buscó b'], [['uno'], '1 pasos · uno']]) {
  test(`${resumenes.length} herramientas se resumen «${resumen}»`, () => assert.equal(resumenDe(resumenes.map((uno) => ({ resumen: uno }))), resumen));
}

for (const [nombre, url] of [['1-a.png', '/api/uploads/1-a.png'], ['1-a b&c/d.png', '/api/uploads/1-a%20b%26c%2Fd.png'], ['', '/api/uploads/']]) {
  test(`«${nombre}» está en ${url}`, () => assert.equal(urlDe('/api', nombre), url));
}
