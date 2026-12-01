import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lanzar, proyectoCon } from '../../compartido/pruebas/ayudantes.js';
import { FALLA, ORDEN, PASA } from './constantes.js';

test('ejecuta solo las unitarias de la carpeta indicada', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, { ficheros: { 'package.json': '{"type":"module"}', 'bien/pruebas/bien.test.js': PASA, 'bien/pruebas/vista.css': '.a { color: red; }', 'mal/pruebas/mal.test.js': FALLA } }), ['bien']);
  assert.equal(salida.status, 0);
  assert.match(salida.stdout, /# pass 1\n/);
  assert.match(salida.stdout, /# fail 0\n/);
});

test('si una unitaria falla, la orden falla', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, { ficheros: { 'package.json': '{"type":"module"}', 'mal/pruebas/mal.test.js': FALLA } }), ['mal']);
  assert.equal(salida.status, 1);
  assert.match(salida.stdout, /# fail 1\n/);
});
