import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirMcp } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E } from '../../compartido/pruebas/constantes.js';

test('borra la entrada y sus trozos', E2E, async (t) => {
  const mcp = await abrirMcp(t);
  assert.deepEqual(await mcp.llamar('delete_entry', { entry_id: 700 }), { texto: '{"ok":true,"deleted_entry_id":700}', error: false });
  const { context_entries: entradas, context_chunks: trozos } = mcp.tablas();
  assert.deepEqual([entradas.map(({ id }) => id), trozos.map(({ entry_id: id }) => id)], [[701, 900], [701, 900]]);
});

test('una entrada que no es del chat no se borra', E2E, async (t) => {
  const mcp = await abrirMcp(t);
  const antes = mcp.tablas();
  assert.deepEqual(await mcp.llamar('delete_entry', { entry_id: 900 }), { texto: 'Sin acceso a la entry 900 en este chat.', error: true });
  assert.deepEqual(mcp.tablas(), antes);
});
