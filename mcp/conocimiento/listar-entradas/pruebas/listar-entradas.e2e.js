import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirMcp } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E } from '../../compartido/pruebas/constantes.js';

test('da las entradas de un contexto, numeradas', E2E, async (t) => {
  const mcp = await abrirMcp(t);
  const { texto, error } = await mcp.llamar('list_entries', { context_id: 70 });
  assert.deepEqual([error, JSON.parse(texto).map(({ n, id, content }) => [n, id, content])], [false, [[1, 700, 'Una entrada ñ 😀'], [2, 701, 'Otra entrada']]]);
});

test('las de un contexto que no es del chat no se ven', E2E, async (t) => {
  const mcp = await abrirMcp(t);
  assert.deepEqual(await mcp.llamar('list_entries', { context_id: 90 }), { texto: 'Sin acceso al contexto 90 en este chat.', error: true });
});
