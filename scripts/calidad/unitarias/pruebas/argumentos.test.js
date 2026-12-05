import { test } from 'node:test';
import assert from 'node:assert/strict';
import { argumentosUnitarias } from '../argumentos.js';
import { SIN_ESTILOS } from '../constantes.js';
import { carpetasNumeradas, noExiste, proyectoCon } from '../../compartido/pruebas/ayudantes.js';

test('sin carpetas, las unitarias de todo el código', (t) => {
  assert.deepEqual(argumentosUnitarias([], proyectoCon(t)), ['--import', SIN_ESTILOS, '--test', 'build/**/*.test.js', 'mcp/**/*.test.js', 'scripts/**/*.test.js', 'server/**/*.test.js', 'web/src/**/*.test.js']);
});

test('mínimo: una carpeta, solo sus unitarias', (t) => {
  assert.deepEqual(argumentosUnitarias(['a/b/'], proyectoCon(t, { carpetas: ['a/b'] })), ['--import', SIN_ESTILOS, '--test', 'a/b/**/*.test.js']);
});

test('máximo: 200 carpetas, las unitarias de cada una', (t) => {
  const carpetas = carpetasNumeradas(200);
  assert.deepEqual(argumentosUnitarias(carpetas, proyectoCon(t, { carpetas })), ['--import', SIN_ESTILOS, '--test', ...carpetas.map((c) => `${c}/**/*.test.js`)]);
});

test('con más de 200 carpetas no lanza nada', (t) => {
  const carpetas = carpetasNumeradas(201);
  assert.throws(() => argumentosUnitarias(carpetas, proyectoCon(t, { carpetas })), { message: 'Como mucho 200 carpetas.' });
});

test('una carpeta que no vale no lanza nada', (t) => {
  assert.throws(() => argumentosUnitarias(['no-esta'], proyectoCon(t)), { message: noExiste('no-esta') });
});
