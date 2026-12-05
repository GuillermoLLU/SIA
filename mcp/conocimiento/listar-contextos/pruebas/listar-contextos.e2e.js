import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirMcp } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E, TABLAS } from '../../compartido/pruebas/constantes.js';

test('da los contextos de los proyectos del chat', E2E, async (t) => {
  const mcp = await abrirMcp(t);
  const { texto, error } = await mcp.llamar('list_contexts');
  assert.deepEqual([error, JSON.parse(texto)], [false, TABLAS.contexts.slice(0, 2)]);
});
