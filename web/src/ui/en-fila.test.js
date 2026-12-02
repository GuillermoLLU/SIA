import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enFila } from './en-fila.js';
import { asentar } from './pruebas/ayudantes-dom.js';

test('libre, abre en el momento; con uno abierto, el siguiente espera a que se cierre y a la pausa, y cada uno recibe lo suyo', async () => {
  const pasos = [];
  const cierres = [];
  const pausas = [];
  const abrir = enFila((opciones) => {
    pasos.push(opciones);
    return new Promise((cerrar) => cierres.push(cerrar));
  }, () => new Promise((listo) => pausas.push(listo)));
  const primero = abrir('uno');
  const segundo = abrir('dos');
  const tercero = abrir('tres');
  assert.deepEqual(pasos, ['uno']);
  cierres[0]('A');
  await asentar();
  assert.deepEqual([await primero, pasos, pausas.length], ['A', ['uno'], 1]);
  pausas[0]();
  await asentar();
  assert.deepEqual(pasos, ['uno', 'dos']);
  cierres[1]('B');
  await asentar();
  pausas[1]();
  await asentar();
  cierres[2]('C');
  assert.deepEqual([await segundo, await tercero, pasos], ['B', 'C', ['uno', 'dos', 'tres']]);
  await asentar();
  abrir('cuatro');
  assert.deepEqual([pasos.at(-1), pausas.length], ['cuatro', 2]);
});

test('al cerrarse uno con otro esperando, el que llega después sigue detrás', async () => {
  const pasos = [];
  const cierres = [];
  const abrir = enFila((opciones) => {
    pasos.push(opciones);
    return new Promise((cerrar) => cierres.push(cerrar));
  }, async () => {});
  abrir('uno');
  abrir('dos');
  cierres[0]();
  await asentar();
  abrir('tres');
  assert.deepEqual(pasos, ['uno', 'dos']);
});
