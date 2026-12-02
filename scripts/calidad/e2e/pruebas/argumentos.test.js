import { test } from 'node:test';
import assert from 'node:assert/strict';
import { argumentosE2e } from '../argumentos.js';
import { carpetasNumeradas, noExiste, proyectoCon } from '../../compartido/pruebas/ayudantes.js';

test('sin carpetas, los e2e de todo el código', (t) => {
  assert.deepEqual(argumentosE2e([], proyectoCon(t)), ['--test', 'build/**/*.e2e.js', 'mcp/**/*.e2e.js', 'scripts/**/*.e2e.js', 'server/**/*.e2e.js', 'web/src/**/*.e2e.js']);
});

test('mínimo: una carpeta, solo sus e2e', (t) => {
  assert.deepEqual(argumentosE2e(['a/b/'], proyectoCon(t, { carpetas: ['a/b'] })), ['--test', 'a/b/**/*.e2e.js']);
});

test('máximo: 200 carpetas, los e2e de cada una', (t) => {
  const carpetas = carpetasNumeradas(200);
  assert.deepEqual(argumentosE2e(carpetas, proyectoCon(t, { carpetas })), ['--test', ...carpetas.map((c) => `${c}/**/*.e2e.js`)]);
});

test('con más de 200 carpetas no lanza nada', (t) => {
  const carpetas = carpetasNumeradas(201);
  assert.throws(() => argumentosE2e(carpetas, proyectoCon(t, { carpetas })), { message: 'Como mucho 200 carpetas.' });
});

test('una carpeta que no vale no lanza nada', (t) => {
  assert.throws(() => argumentosE2e(['no-esta'], proyectoCon(t)), { message: noExiste('no-esta') });
});
