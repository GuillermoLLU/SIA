import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mutar } from '../mutar.js';
import { opcionesMutacion } from '../opciones.js';
import { carpetasNumeradas, noExiste, proyectoCon } from '../../compartido/pruebas/ayudantes.js';
import { strykerQueDevuelve, strykerQueFalla } from './ayudantes.js';

test('con todos los mutantes detectados, devuelve 0 y muta esas carpetas', async (t) => {
  const { Stryker, creados } = strykerQueDevuelve([{ status: 'Killed' }, { status: 'Timeout' }]);
  assert.equal(await mutar(['node', 'mutacion.js', 'a', 'b/c/'], proyectoCon(t, { carpetas: ['a', 'b/c'] }), Stryker), 0);
  assert.deepEqual(creados, [opcionesMutacion(['a', 'b/c'])]);
});

test('sin mutantes, devuelve 0', async (t) => {
  const { Stryker } = strykerQueDevuelve([]);
  assert.equal(await mutar(['node', 'mutacion.js', 'a'], proyectoCon(t, { carpetas: ['a'] }), Stryker), 0);
});

for (const status of ['Survived', 'NoCoverage']) {
  test(`un mutante ${status} hace fallar la orden`, async (t) => {
    const { Stryker } = strykerQueDevuelve([{ status: 'Killed' }, { status }]);
    assert.equal(await mutar(['node', 'mutacion.js', 'a'], proyectoCon(t, { carpetas: ['a'] }), Stryker), 1);
  });
}

test('máximo: muta 200 carpetas a la vez', async (t) => {
  const carpetas = carpetasNumeradas(200);
  const { Stryker, creados } = strykerQueDevuelve([]);
  assert.equal(await mutar(['node', 'mutacion.js', ...carpetas], proyectoCon(t, { carpetas }), Stryker), 0);
  assert.deepEqual(creados, [opcionesMutacion(carpetas)]);
});

test('con más de 200 carpetas no muta nada', async (t) => {
  const error = t.mock.method(console, 'error', () => {});
  const carpetas = carpetasNumeradas(201);
  const { Stryker, creados } = strykerQueDevuelve([]);
  assert.equal(await mutar(['node', 'mutacion.js', ...carpetas], proyectoCon(t, { carpetas }), Stryker), 2);
  assert.deepEqual(creados, []);
  assert.deepEqual(error.mock.calls.map((llamada) => llamada.arguments), [['Como mucho 200 carpetas.']]);
});

test('sin carpetas no muta nada: la mutación se lanza por feature', async (t) => {
  const error = t.mock.method(console, 'error', () => {});
  const { Stryker, creados } = strykerQueDevuelve([]);
  assert.equal(await mutar(['node', 'mutacion.js'], proyectoCon(t), Stryker), 2);
  assert.deepEqual(creados, []);
  assert.deepEqual(error.mock.calls.map((llamada) => llamada.arguments), [['Indica al menos una carpeta: la mutación se lanza por feature.']]);
});

test('una carpeta que no vale no muta nada', async (t) => {
  const error = t.mock.method(console, 'error', () => {});
  const { Stryker, creados } = strykerQueDevuelve([]);
  assert.equal(await mutar(['node', 'mutacion.js', 'no-esta'], proyectoCon(t), Stryker), 2);
  assert.deepEqual(creados, []);
  assert.deepEqual(error.mock.calls.map((llamada) => llamada.arguments), [[noExiste('no-esta')]]);
});

test('si Stryker no puede mutar, lo dice y devuelve 2', async (t) => {
  const error = t.mock.method(console, 'error', () => {});
  assert.equal(await mutar(['node', 'mutacion.js', 'a'], proyectoCon(t, { carpetas: ['a'] }), strykerQueFalla('Las pruebas fallan sin mutar nada.')), 2);
  assert.deepEqual(error.mock.calls.map((llamada) => llamada.arguments), [['Las pruebas fallan sin mutar nada.']]);
});
