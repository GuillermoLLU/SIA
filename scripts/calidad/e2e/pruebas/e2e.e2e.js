import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { lanzar, proyectoCon } from '../../compartido/pruebas/ayudantes.js';
import { cortarAlArrancar, vive } from './ayudantes.js';
import { ARRANCA, FALLA, ORDEN, PASA, SENALES } from './constantes.js';

test('ejecuta solo los e2e de la carpeta indicada', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, { ficheros: { 'package.json': '{"type":"module"}', 'bien/pruebas/bien.e2e.js': PASA, 'bien/pruebas/otra.test.js': FALLA, 'mal/pruebas/mal.e2e.js': FALLA } }), ['bien']);
  assert.equal(salida.status, 0);
  assert.match(salida.stdout, /# pass 1\n/);
  assert.match(salida.stdout, /# fail 0\n/);
});

test('si un e2e falla, la orden falla', (t) => {
  const salida = lanzar(ORDEN, proyectoCon(t, { ficheros: { 'package.json': '{"type":"module"}', 'mal/pruebas/mal.e2e.js': FALLA } }), ['mal']);
  assert.equal(salida.status, 1);
  assert.match(salida.stdout, /# fail 1\n/);
});

for (const senal of SENALES) {
  test(`al cortarla con ${senal} no deja procesos ni carpetas temporales`, async (t) => {
    const proyecto = proyectoCon(t, { ficheros: { 'package.json': '{"type":"module"}', 'f/pruebas/a.e2e.js': ARRANCA } });
    const { hijo, prueba, temporal } = await cortarAlArrancar(ORDEN, proyecto, 'f', path.join(proyecto, 'marca'), senal);
    assert.deepEqual([vive(hijo), vive(prueba), fs.existsSync(temporal)], [false, false, false]);
  });
}
