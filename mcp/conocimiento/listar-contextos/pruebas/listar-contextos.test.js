import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseFalsa, leido } from '../../compartido/pruebas/ayudantes.js';
import { TABLAS } from '../../compartido/pruebas/constantes.js';
import { crearListarContextos } from '../listar-contextos.js';

test('los de los proyectos del chat, por id', async () => {
  const { base, pedidas } = baseFalsa();
  const { texto, error } = leido(await crearListarContextos({ base, proyectos: [7, 8] }).hacer());
  assert.deepEqual([error, JSON.parse(texto)], [false, TABLAS.contexts.slice(0, 2)]);
  assert.deepEqual(pedidas, [['GET contexts', '?select=id,name,description,project_id&project_id=in.(7,8)&order=id.asc', undefined]]);
});

test('sin ninguno da una lista vacía', async () => {
  const { base } = baseFalsa({ tablas: { contexts: [] } });
  assert.deepEqual(leido(await crearListarContextos({ base, proyectos: [7] }).hacer()), { texto: '[]', error: false });
});

test('si la base falla da su motivo', async () => {
  const { base } = baseFalsa({ falla: 'GET contexts' });
  assert.deepEqual(leido(await crearListarContextos({ base, proyectos: [7] }).hacer()), { texto: 'Error listando contextos: no deja', error: true });
});

test('sin proyectos no pide nada', async () => {
  const { base, pedidas } = baseFalsa();
  await crearListarContextos({ base, proyectos: [] }).hacer();
  assert.deepEqual(pedidas, []);
});
