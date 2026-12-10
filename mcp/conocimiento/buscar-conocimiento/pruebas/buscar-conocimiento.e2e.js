import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirMcp } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E } from '../../compartido/pruebas/constantes.js';
import { HALLADOS, TROZOS } from './constantes.js';

test('da lo más parecido de los proyectos del chat', E2E, async (t) => {
  const mcp = await abrirMcp(t, TROZOS);
  const { texto, error } = await mcp.llamar('search_knowledge', { query: '¿Qué hay?' });
  assert.deepEqual([error, JSON.parse(texto)], [false, HALLADOS]);
});

test('una búsqueda vacía se rechaza diciendo qué falta', E2E, async (t) => {
  const mcp = await abrirMcp(t);
  const { texto, error } = await mcp.llamar('search_knowledge', { query: '  ' });
  assert.equal(error, true);
  assert.match(texto, /query/);
});
