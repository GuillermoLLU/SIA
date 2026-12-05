import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemaContrasena } from '../politica.js';

test('de 6 a 1024 caracteres, sin exigir tipos de carácter', () => {
  for (const contrasena of ['123456', 'sencilla', 'x'.repeat(1024)]) assert.equal(problemaContrasena(contrasena), null);
});

for (const contrasena of ['', '      ', undefined, null, 123456, ['123456']]) {
  test(`vacía, solo con espacios o lo que no es texto pide escribirla: ${JSON.stringify(contrasena)}`, () => {
    assert.equal(problemaContrasena(contrasena), 'Escribe la contraseña nueva.');
  });
}

test('menos de 6 caracteres no vale, aunque lleve espacios', () => {
  for (const contrasena of ['corta', ' a b ']) assert.equal(problemaContrasena(contrasena), 'La contraseña necesita 6 caracteres o más.');
});

test('más de 1024 caracteres no vale', () => {
  assert.equal(problemaContrasena('x'.repeat(1025)), 'La contraseña admite como mucho 1024 caracteres.');
});
