import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes-carpetas.js';
import { imagenesDe } from '../imagenes.js';
import { ponerImagen } from './ayudantes.js';

test('lee la ruta más larga que está, aunque lleve espacios', (t) => {
  const ruta = ponerImagen(t, 'mi foto.png', 'PNG!');
  assert.deepEqual(imagenesDe(`y /o ${ruta} y dime`), [{ ruta, datos: Buffer.from('PNG!') }]);
});

test('la misma dos veces se lee como una', (t) => {
  const ruta = ponerImagen(t, 'foto.png', 'PNG!');
  assert.equal(imagenesDe(`${ruta}\n${ruta}`).length, 1);
});

test('la que no está no se adjunta', (t) => assert.deepEqual(imagenesDe(path.join(carpetaTemporal(t), 'no-esta.png')), []));

test('una carpeta no se adjunta', (t) => {
  const carpeta = path.join(carpetaTemporal(t), 'carpeta.png');
  fs.mkdirSync(carpeta);
  assert.deepEqual(imagenesDe(carpeta), []);
});

for (const [bytes, cuantas] of [[0, 0], [1, 1], [3 * 1024 * 1024, 1], [3 * 1024 * 1024 + 1, 0]]) {
  test(`una imagen de ${bytes} bytes ${cuantas ? 'se adjunta' : 'se queda en su ruta'}`, (t) => assert.equal(imagenesDe(ponerImagen(t, 'foto.png', Buffer.alloc(bytes))).length, cuantas));
}
