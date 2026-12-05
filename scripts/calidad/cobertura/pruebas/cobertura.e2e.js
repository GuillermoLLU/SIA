import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lanzar, proyectoCon } from '../../compartido/pruebas/ayudantes.js';
import { A_MEDIAS, ENTERA, MODULO, ORDEN } from './constantes.js';

test('con todo cubierto, la orden pasa', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, { ficheros: { 'package.json': '{"type":"module"}', 'f/signo.js': MODULO, 'f/signo.css': '.a { color: red; }', 'f/pruebas/signo.test.js': ENTERA } }), ['f']);
  assert.equal(salida.status, 0);
  assert.match(salida.stdout, /signo\.js \| 100\.00 \| +100\.00 \| +100\.00/);
});

test('con una rama sin cubrir, la orden falla', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, { ficheros: { 'package.json': '{"type":"module"}', 'f/signo.js': MODULO, 'f/signo.css': '.a { color: red; }', 'f/pruebas/signo.test.js': A_MEDIAS } }), ['f']);
  assert.equal(salida.status, 1);
  assert.match(salida.stdout, /branch coverage does not meet threshold of 100%/);
});
