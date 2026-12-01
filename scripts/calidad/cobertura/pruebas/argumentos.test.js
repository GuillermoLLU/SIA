import { test } from 'node:test';
import assert from 'node:assert/strict';
import { argumentosCobertura } from '../argumentos.js';
import { SIN_ESTILOS } from '../../compartido/constantes.js';
import { carpetasNumeradas, noExiste, proyectoCon } from '../../compartido/pruebas/ayudantes.js';

test('mide solo esas carpetas, sin sus pruebas, con el 100 % como mínimo y con sus unitarias y sus e2e', (t) => {
  assert.deepEqual(argumentosCobertura(['a', 'b/c/'], proyectoCon(t, { carpetas: ['a', 'b/c'] })), [
    '--import',
    SIN_ESTILOS,
    '--test',
    '--experimental-test-coverage',
    '--test-coverage-include=a/**',
    '--test-coverage-include=b/c/**',
    '--test-coverage-exclude=**/pruebas/**',
    '--test-coverage-exclude=**/*.test.js',
    '--test-coverage-exclude=**/*.e2e.js',
    '--test-coverage-lines=100',
    '--test-coverage-branches=100',
    '--test-coverage-functions=100',
    'a/**/*.test.js',
    'b/c/**/*.test.js',
    'a/**/*.e2e.js',
    'b/c/**/*.e2e.js',
  ]);
});

test('máximo: 200 carpetas, cada una medida con sus pruebas', (t) => {
  const carpetas = carpetasNumeradas(200);
  const argumentos = argumentosCobertura(carpetas, proyectoCon(t, { carpetas }));
  assert.equal(argumentos.filter((a) => a.startsWith('--test-coverage-include=')).length, 200);
  assert.equal(argumentos.at(-1), 'c199/**/*.e2e.js');
});

test('con más de 200 carpetas no mide nada', (t) => {
  const carpetas = carpetasNumeradas(201);
  assert.throws(() => argumentosCobertura(carpetas, proyectoCon(t, { carpetas })), { message: 'Como mucho 200 carpetas.' });
});

test('sin carpetas no mide nada: la cobertura se mide por feature', (t) => {
  assert.throws(() => argumentosCobertura([], proyectoCon(t)), { message: 'Indica al menos una carpeta: la cobertura se mide por feature.' });
});

test('una carpeta que no vale no mide nada', (t) => {
  assert.throws(() => argumentosCobertura(['no-esta'], proyectoCon(t)), { message: noExiste('no-esta') });
});
