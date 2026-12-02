import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from './pruebas/ayudantes-dom.js';
import { filaDePrueba } from './pruebas/ayudantes-dialogo.js';

test('libre, abre en el momento; con uno abierto, el siguiente espera a que se cierre y repose, con todo tapado, y cada uno recibe lo suyo', async () => {
  const fila = filaDePrueba();
  const primero = fila.abrir('uno');
  const segundo = fila.abrir('dos');
  const tercero = fila.abrir('tres');
  assert.deepEqual([fila.pasos, fila.tapados()], [['uno'], 0]);
  await fila.cerrar('A');
  assert.deepEqual([await primero, fila.pasos, fila.tapados()], ['A', ['uno'], 1]);
  await fila.reposar();
  assert.deepEqual([fila.pasos, fila.tapados()], [['uno', 'dos'], 0]);
  await fila.cerrar('B');
  await fila.reposar();
  await fila.cerrar('C');
  assert.deepEqual([await segundo, await tercero, fila.pasos], ['B', 'C', ['uno', 'dos', 'tres']]);
});

test('el que se abre nada más cerrarse otro también espera a que repose; después, abre en el momento', async () => {
  const fila = filaDePrueba();
  fila.abrir('uno');
  await fila.cerrar();
  fila.abrir('dos');
  await asentar();
  assert.deepEqual([fila.pasos, fila.tapados()], [['uno'], 1]);
  await fila.reposar();
  assert.deepEqual([fila.pasos, fila.tapados()], [['uno', 'dos'], 0]);
  await fila.cerrar();
  assert.equal(fila.tapados(), 0);
  await fila.reposar();
  fila.abrir('tres');
  assert.deepEqual(fila.pasos, ['uno', 'dos', 'tres']);
});

test('cuando reposa uno con otro ya detrás, el que llega después sigue en la fila', async () => {
  const fila = filaDePrueba();
  fila.abrir('uno');
  fila.abrir('dos');
  await fila.cerrar();
  await fila.reposar();
  fila.abrir('tres');
  await asentar();
  assert.deepEqual(fila.pasos, ['uno', 'dos']);
});
