import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { lanzar, proyectoCon } from '../../compartido/pruebas/ayudantes.js';
import { DETECTA, MODULO, NO_DETECTA, ORDEN } from './constantes.js';

test('si las unitarias detectan todos los mutantes, la orden pasa y guarda lo hecho', (t) => {
  const proyecto = proyectoCon(t, { ficheros: { 'package.json': '{"type":"module"}', 'f/doble.js': MODULO, 'f/doble.css': '.a { color: red; }', 'f/pruebas/doble.test.js': DETECTA } });
  const salida = lanzar(ORDEN, proyecto, ['f']);
  assert.equal(salida.status, 0);
  assert.match(salida.stdout, /doble\.js +\| +100\.00 \|/);
  assert.equal(fs.readdirSync(path.join(proyecto, 'reports', 'mutacion')).length, 1);
});

test('si sobrevive un mutante, la orden falla', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, { ficheros: { 'package.json': '{"type":"module"}', 'f/doble.js': MODULO, 'f/doble.css': '.a { color: red; }', 'f/pruebas/doble.test.js': NO_DETECTA } }), ['f']);
  assert.equal(salida.status, 1);
  assert.match(salida.stdout, /\[Survived\]/);
});
