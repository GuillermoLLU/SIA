import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseFalsa, conPermitidos, leido } from '../../compartido/pruebas/ayudantes.js';
import { SIN_PROYECTOS } from '../../compartido/constantes.js';
import { crearGuardarEntrada } from '../guardar-entrada.js';
import { sinModelo, vectorizar } from './ayudantes.js';
import { ENTRADA, LARGA } from './constantes.js';

test('guarda la entrada y sus trozos vectorizados, y dice cuántas van en el contexto', async () => {
  const { base, pedidas, tablas } = baseFalsa();
  const { texto, error } = leido(await crearGuardarEntrada({ ...conPermitidos(base), vectorizar }).hacer(LARGA));
  const { ref_interna: id, ...resto } = JSON.parse(texto);
  assert.deepEqual([error, resto], [false, { ok: true, posicion_en_contexto: 3, chunks: 2 }]);
  assert.deepEqual(pedidas.map(([paso, filtro]) => [paso, filtro]), [
    ['GET contexts', '?select=id&project_id=in.(7,8)'],
    ['GET context_chunks', `?select=entry_id&chunk_index=eq.0&chunk_text=eq.${'a'.repeat(500)}`],
    ['POST context_entries', '?select=id'],
    ['POST context_chunks', '?columns="entry_id","chunk_text","chunk_index","embedding"'],
    ['HEAD context_entries', '?select=*&context_id=eq.70'],
  ]);
  assert.deepEqual(tablas.context_entries.at(-1), { id, context_id: 70, content: LARGA.content, source_type: 'file', source_agent: 'sia', created_by: 'sia' });
  assert.deepEqual(pedidas[3][2], [
    { entry_id: id, chunk_text: 'a'.repeat(500), chunk_index: 0, embedding: `[passage ${'a'.repeat(500)}]` },
    { entry_id: id, chunk_text: 'a'.repeat(76), chunk_index: 1, embedding: `[passage ${'a'.repeat(76)}]` },
  ]);
});

test('en un contexto que no es del chat no guarda nada', async () => {
  const { base, pedidas } = baseFalsa();
  assert.deepEqual(leido(await crearGuardarEntrada({ ...conPermitidos(base), vectorizar }).hacer({ ...ENTRADA, context_id: 90 })), { texto: 'Sin acceso al contexto 90: no puedes guardar ahí en este chat.', error: true });
  assert.deepEqual(pedidas.map(([paso]) => paso), ['GET contexts']);
});

test('si no se puede vectorizar no guarda nada', async () => {
  const { base, pedidas } = baseFalsa();
  await assert.rejects(crearGuardarEntrada({ ...conPermitidos(base), vectorizar: sinModelo }).hacer(ENTRADA), { message: 'sin red' });
  assert.deepEqual(pedidas.map(([paso]) => paso), ['GET contexts', 'GET context_chunks']);
});

test('si la base no deja crear la entrada da su motivo', async () => {
  const { base, pedidas } = baseFalsa({ falla: 'POST context_entries' });
  assert.deepEqual(leido(await crearGuardarEntrada({ ...conPermitidos(base), vectorizar }).hacer(ENTRADA)), { texto: 'Error creando la entry: no deja', error: true });
  assert.equal(pedidas.length, 3);
});

test('si la base no deja guardar los trozos quita la entrada y lo dice', async () => {
  const { base, pedidas, tablas } = baseFalsa({ falla: 'POST context_chunks' });
  assert.deepEqual(leido(await crearGuardarEntrada({ ...conPermitidos(base), vectorizar }).hacer(ENTRADA)), { texto: 'Error guardando los chunks (entry revertida): no deja', error: true });
  assert.equal(pedidas.at(-1)[0], 'DELETE context_entries');
  assert.deepEqual(tablas.context_entries.map(({ id }) => id), [700, 701, 900]);
});

test('sin proyectos no pide nada', async () => {
  const { base, pedidas } = baseFalsa();
  const { texto } = leido(await crearGuardarEntrada({ ...conPermitidos(base), vectorizar, proyectos: [] }).hacer(ENTRADA));
  assert.deepEqual([texto, pedidas], [SIN_PROYECTOS, []]);
});

test('la misma entrada dos veces seguidas se guarda una sola vez', async () => {
  const { base, tablas } = baseFalsa();
  const { hacer } = crearGuardarEntrada({ ...conPermitidos(base), vectorizar });
  const { ref_interna: id } = JSON.parse(leido(await hacer(ENTRADA)).texto);
  assert.deepEqual(leido(await hacer(ENTRADA)), { texto: JSON.stringify({ ok: true, ya_estaba: true, ref_interna: id }), error: false });
  assert.equal(tablas.context_entries.length, 4);
});

test('la misma entrada dos veces a la vez se guarda una sola vez', async () => {
  const { base, tablas } = baseFalsa();
  const { hacer } = crearGuardarEntrada({ ...conPermitidos(base), vectorizar });
  await Promise.all([hacer(ENTRADA), hacer(ENTRADA)]);
  assert.deepEqual([tablas.context_entries.length, tablas.context_chunks.length], [4, 4]);
});

test('el mismo texto en otro contexto se guarda', async () => {
  const { base, tablas } = baseFalsa();
  const { hacer } = crearGuardarEntrada({ ...conPermitidos(base), vectorizar });
  await hacer(ENTRADA);
  await hacer({ ...ENTRADA, context_id: 80 });
  assert.equal(tablas.context_entries.length, 5);
});
