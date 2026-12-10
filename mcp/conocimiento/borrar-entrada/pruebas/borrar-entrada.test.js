import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseFalsa, conPermitidos, leido } from '../../compartido/pruebas/ayudantes.js';
import { SIN_PROYECTOS } from '../../compartido/constantes.js';
import { crearBorrarEntrada } from '../borrar-entrada.js';

test('borra primero sus trozos y después la entrada', async () => {
  const { base, pedidas, tablas } = baseFalsa();
  assert.deepEqual(leido(await crearBorrarEntrada(conPermitidos(base)).hacer({ entry_id: 700 })), { texto: '{"ok":true,"deleted_entry_id":700}', error: false });
  assert.deepEqual(pedidas.map(([paso, filtro]) => [paso, filtro]), [
    ['GET context_entries', '?select=context_id&id=eq.700'],
    ['GET contexts', '?select=id&project_id=in.(7,8)'],
    ['DELETE context_chunks', '?entry_id=eq.700'],
    ['DELETE context_entries', '?id=eq.700'],
  ]);
  assert.deepEqual([tablas.context_entries.map(({ id }) => id), tablas.context_chunks.map(({ entry_id: id }) => id)], [[701, 900], [701, 900]]);
});

for (const id of [900, 12345]) {
  test(`la entrada ${id}, ajena o que no existe, no se borra`, async () => {
    const { base, pedidas } = baseFalsa();
    assert.deepEqual(leido(await crearBorrarEntrada(conPermitidos(base)).hacer({ entry_id: id })), { texto: `Sin acceso a la entry ${id} en este chat.`, error: true });
    assert.equal(pedidas.some(([paso]) => paso.startsWith('DELETE')), false);
  });
}

test('si no se puede leer la entrada, no se borra', async () => {
  const { base, pedidas } = baseFalsa({ falla: 'GET context_entries' });
  assert.deepEqual(leido(await crearBorrarEntrada(conPermitidos(base)).hacer({ entry_id: 700 })), { texto: 'Sin acceso a la entry 700 en este chat.', error: true });
  assert.equal(pedidas.length, 1);
});

for (const [falla, texto, hechos] of [['DELETE context_chunks', 'Error eliminando chunks: no deja', 3], ['DELETE context_entries', 'Error eliminando la entry: no deja', 4]]) {
  test(`si falla ${falla} da su motivo`, async () => {
    const { base, pedidas } = baseFalsa({ falla });
    assert.deepEqual(leido(await crearBorrarEntrada(conPermitidos(base)).hacer({ entry_id: 700 })), { texto, error: true });
    assert.equal(pedidas.length, hechos);
  });
}

test('sin proyectos no pide nada', async () => {
  const { base, pedidas } = baseFalsa();
  const { texto } = leido(await crearBorrarEntrada({ ...conPermitidos(base), proyectos: [] }).hacer({ entry_id: 700 }));
  assert.deepEqual([texto, pedidas], [SIN_PROYECTOS, []]);
});
