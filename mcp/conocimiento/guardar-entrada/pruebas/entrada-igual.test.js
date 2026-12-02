import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseFalsa } from '../../compartido/pruebas/ayudantes.js';
import { entradaIgual } from '../entrada-igual.js';
import { conIguales } from './ayudantes.js';
import { LARGA, PRIMERO } from './constantes.js';

for (const [caso, entradas, esperado] of [
  ['ninguna', [], null],
  ['dos iguales', [{ id: 5, content: LARGA.content }, { id: 9, content: LARGA.content }], 5],
  ['una igual', [{ id: 5, content: LARGA.content }], 5],
  ['otra que empieza igual y la igual', [{ id: 5, content: `${LARGA.content}b` }, { id: 9, content: LARGA.content }], 9],
  ['solo una que empieza igual', [{ id: 5, content: `${LARGA.content}b` }], null],
  ['una igual en otro contexto', [{ id: 5, context_id: 80, content: LARGA.content }], null],
  ['una con ese trozo, pero no el primero', [{ id: 5, content: LARGA.content, indice: 1 }], null],
]) {
  test(`con ${caso} da ${esperado}`, async () => {
    const { base } = baseFalsa({ tablas: conIguales(entradas) });
    assert.equal(await entradaIgual(base, 70, LARGA.content, PRIMERO), esperado);
  });
}

test('busca por el primer trozo y, solo si lo hay, mira sus entradas', async () => {
  const { base, pedidas } = baseFalsa({ tablas: conIguales([{ id: 5, content: LARGA.content }]) });
  await entradaIgual(base, 70, LARGA.content, PRIMERO);
  assert.deepEqual(pedidas.map(([paso, filtro]) => [paso, filtro]), [
    ['GET context_chunks', `?select=entry_id&chunk_index=eq.0&chunk_text=eq.${PRIMERO}`],
    ['GET context_entries', '?select=id,content&context_id=eq.70&id=in.(5)'],
  ]);
});

test('si nadie lo tiene no mira entradas', async () => {
  const { base, pedidas } = baseFalsa({ tablas: {} });
  await entradaIgual(base, 70, LARGA.content, PRIMERO);
  assert.equal(pedidas.length, 1);
});

for (const falla of ['GET context_chunks', 'GET context_entries']) {
  test(`si falla ${falla} da su motivo`, async () => {
    const { base } = baseFalsa({ tablas: conIguales([{ id: 5, content: LARGA.content }]), falla });
    await assert.rejects(entradaIgual(base, 70, LARGA.content, PRIMERO), { message: 'no deja' });
  });
}
