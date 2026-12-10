import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conAcceso } from '../con-acceso.js';
import { leido } from './ayudantes.js';

test('con base y proyectos hace lo suyo con sus argumentos', async () => {
  assert.equal(await conAcceso({ base: {}, proyectos: [7] }, async ({ query }) => query)({ query: 'a' }), 'a');
});

test('sin base lo dice', async () => {
  assert.deepEqual(leido(await conAcceso({ base: null, proyectos: [7] }, async () => 'a')({})), { texto: 'No hay base de conocimiento conectada. Cierra este chat y abre uno nuevo con tu sesión iniciada en SIA.', error: false });
});

test('sin proyectos lo dice', async () => {
  assert.deepEqual(leido(await conAcceso({ base: {}, proyectos: [] }, async () => 'a')({})), { texto: 'No tienes acceso a ningún conocimiento en este chat. Pide a quien gestiona Equipo en SIA que te asigne un proyecto y abre un chat nuevo.', error: false });
});
