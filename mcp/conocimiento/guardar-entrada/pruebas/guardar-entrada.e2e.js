import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirMcp } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E } from '../../compartido/pruebas/constantes.js';

test('guarda la entrada con sus trozos vectorizados', E2E, async (t) => {
  const mcp = await abrirMcp(t);
  const content = `Título ñ 😀\n\n${'palabra '.repeat(80).trim()}`;
  const { texto, error } = await mcp.llamar('ingest_knowledge', { context_id: 70, content });
  const { ref_interna: id, ...resto } = JSON.parse(texto);
  assert.deepEqual([error, resto], [false, { ok: true, posicion_en_contexto: 3, chunks: 2 }]);
  const { context_entries: entradas, context_chunks: trozos } = mcp.tablas();
  assert.deepEqual(entradas.at(-1), { id, context_id: 70, content, source_type: 'conversation', source_agent: 'sia', created_by: 'sia' });
  assert.deepEqual(trozos.slice(3).map(({ entry_id: de, chunk_index: i, chunk_text: trozo, embedding }) => [de, i, embedding === `[${`passage: ${trozo}`.length}]`]), [[id, 0, true], [id, 1, true]]);
});

test('en un contexto que no es del chat no guarda nada', E2E, async (t) => {
  const mcp = await abrirMcp(t);
  const antes = mcp.tablas();
  const { texto, error } = await mcp.llamar('ingest_knowledge', { context_id: 90, content: 'x'.repeat(50) });
  assert.deepEqual([error, texto, mcp.tablas()], [true, 'Sin acceso al contexto 90: no puedes guardar ahí en este chat.', antes]);
});

test('la misma entrada enviada dos veces a la vez se guarda una sola vez', E2E, async (t) => {
  const mcp = await abrirMcp(t);
  const entrada = { context_id: 70, content: `Doble envío 😀 ${'x'.repeat(50)}` };
  const respuestas = await Promise.all([mcp.llamar('ingest_knowledge', entrada), mcp.llamar('ingest_knowledge', entrada)]);
  assert.equal(new Set(respuestas.map(({ texto }) => JSON.parse(texto).ref_interna)).size, 1);
  assert.equal(mcp.tablas().context_entries.filter(({ content }) => content === entrada.content).length, 1);
});
