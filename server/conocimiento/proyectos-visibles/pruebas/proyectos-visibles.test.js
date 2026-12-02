import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseDeTablasFalsa } from '../../compartido/pruebas/ayudantes.js';
import { crearProyectosVisibles } from '../proyectos-visibles.js';
import { BASE, TABLAS } from './constantes.js';

test('los proyectos que abren sus tokens, una vez cada uno y sin los que ya no están', async (t) => {
  const { db } = baseDeTablasFalsa(t, TABLAS);
  assert.deepEqual(await crearProyectosVisibles({ abrirBase: () => db, necesitaEsquema: async () => false })(BASE), [{ id: 1, name: 'SGA' }, { id: 2, name: 'SISU' }]);
});

test('si la base no deja leerlos, ninguno', async (t) => {
  const { db } = baseDeTablasFalsa(t, TABLAS, [['GET', 'access_grants']]);
  assert.deepEqual(await crearProyectosVisibles({ abrirBase: () => db, necesitaEsquema: async () => false })(BASE), []);
});

for (const base of [null, { ...BASE, key: '' }, { ...BASE, tokens: [] }]) {
  test(`sin base, sin clave o sin tokens, ninguno y sin preguntar: ${JSON.stringify(base)}`, async () => {
    const abrirBase = () => assert.fail('no debe abrirla');
    assert.deepEqual(await crearProyectosVisibles({ abrirBase, necesitaEsquema: abrirBase })(base), []);
  });
}

test('una base sin el esquema al día no se abre', async () => {
  assert.deepEqual(await crearProyectosVisibles({ abrirBase: () => assert.fail('no debe abrirla'), necesitaEsquema: async () => true })(BASE), []);
});
