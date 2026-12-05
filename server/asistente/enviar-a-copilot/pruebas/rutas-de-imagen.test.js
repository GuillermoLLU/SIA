import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutasDeImagen } from '../rutas-de-imagen.js';

for (const [texto, rutas] of [
  ['', []],
  ['hola', []],
  ['nada.png suelto', [[]]],
  ['mira /ws/1-foto.png y dime', [['/ws/1-foto.png']]],
  ['/a.png', [['/a.png']]],
  ['\t/a.png', [['/a.png']]],
  ['x/a.png', [[]]],
  ['/a.pngx', []],
  ['/a.png,', []],
  ['/a.txt', []],
  ['/a.bmp', []],
  ['/a.PNG /b.Jpg', [['/a.PNG'], ['/a.PNG /b.Jpg', '/b.Jpg']]],
  ['/a.jpeg', [['/a.jpeg']]],
  ['/a.gif', [['/a.gif']]],
  ['/a.webp', [['/a.webp']]],
  ['C:\\fotos\\a.jpg', [['C:\\fotos\\a.jpg']]],
  ['z:\\a.jpg', [['z:\\a.jpg']]],
  ['/apng', []],
  ['/a.jpeeg', []],
  ['A:\\a.png', [['A:\\a.png']]],
  ['Z:\\a.png', [['Z:\\a.png']]],
  ['a:\\a.png', [['a:\\a.png']]],
  ['@:\\a.png', [[]]],
  ['[:\\a.png', [[]]],
  ['`:\\a.png', [[]]],
  ['{:\\a.png', [[]]],
  ['C:a.jpg', [[]]],
  ['CC:\\a.jpg', [[]]],
  ['¿qué color? y/o /Users/a/Application Support/3-foto.png', [['/Users/a/Application Support/3-foto.png']]],
  ['/uno /dos.png', [['/uno /dos.png', '/dos.png']]],
  ['/a.png\n/b.png', [['/a.png'], ['/b.png']]],
  ['/a.png /despues', [['/a.png']]],
]) {
  test(`las rutas de ${JSON.stringify(texto)}`, () => assert.deepEqual(rutasDeImagen(texto), rutas));
}

for (const [largo, hay] of [[1024, 1], [1025, 0]]) {
  test(`una ruta de ${largo} letras ${hay ? 'cuenta' : 'no cuenta'}`, () => assert.equal(rutasDeImagen(`/${'a'.repeat(largo - 5)}.png`)[0].length, hay));
}

test('el largo se cuenta desde donde empieza la ruta', () => assert.deepEqual(rutasDeImagen(`${'x'.repeat(600)} /${'a'.repeat(600)}.png`)[0].length, 1));

for (const [cuantas, separador] of [[100, '\n'], [101, '\n'], [100, ' '], [101, ' ']]) {
  test(`de ${cuantas} imágenes separadas por ${JSON.stringify(separador)} se miran 100`, () => assert.equal(rutasDeImagen(Array(cuantas).fill('/a.png').join(separador)).length, 100));
}
