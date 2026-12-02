import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseFalsa, conPermitidos, leido } from '../../compartido/pruebas/ayudantes.js';
import { SIN_PROYECTOS } from '../../compartido/constantes.js';
import { crearListarEntradas } from '../listar-entradas.js';
import { entradasDe } from './ayudantes.js';

test('las de un contexto, numeradas', async () => {
  const { base, pedidas, tablas } = baseFalsa({ tablas: { contexts: [{ id: 70, project_id: 7 }], context_entries: entradasDe(2) } });
  const { texto, error } = leido(await crearListarEntradas(conPermitidos(base)).hacer({ context_id: 70 }));
  assert.deepEqual([error, JSON.parse(texto)], [false, tablas.context_entries.map((entrada, i) => ({ n: i + 1, ...entrada }))]);
  assert.deepEqual(pedidas.at(-1), ['GET context_entries', '?select=id,content,source_type,created_at&context_id=eq.70&order=id.asc&offset=0&limit=1000', undefined]);
});

for (const [cuantas, tandas] of [[0, 1], [999, 1], [1000, 2], [1001, 2], [2300, 3]]) {
  test(`se piden por tandas de 1000 hasta agotarlas: ${cuantas}`, async () => {
    const { base, pedidas } = baseFalsa({ tablas: { contexts: [{ id: 70, project_id: 7 }], context_entries: entradasDe(cuantas) } });
    const { texto } = leido(await crearListarEntradas(conPermitidos(base)).hacer({ context_id: 70 }));
    assert.deepEqual(JSON.parse(texto).map(({ n, id }) => [n, id]), entradasDe(cuantas).map(({ id }) => [id, id]));
    assert.equal(pedidas.filter(([paso]) => paso === 'GET context_entries').length, tandas);
  });
}

test('las de un contexto que no es del chat no se piden', async () => {
  const { base, pedidas } = baseFalsa();
  assert.deepEqual(leido(await crearListarEntradas(conPermitidos(base)).hacer({ context_id: 90 })), { texto: 'Sin acceso al contexto 90 en este chat.', error: true });
  assert.deepEqual(pedidas.map(([paso]) => paso), ['GET contexts']);
});

test('si la base falla da su motivo', async () => {
  const { base } = baseFalsa({ falla: 'GET context_entries' });
  assert.deepEqual(leido(await crearListarEntradas(conPermitidos(base)).hacer({ context_id: 70 })), { texto: 'Error listando entries: no deja', error: true });
});

test('sin proyectos no pide nada', async () => {
  const { base, pedidas } = baseFalsa();
  const { texto } = leido(await crearListarEntradas({ ...conPermitidos(base), proyectos: [] }).hacer({ context_id: 70 }));
  assert.deepEqual([texto, pedidas], [SIN_PROYECTOS, []]);
});
