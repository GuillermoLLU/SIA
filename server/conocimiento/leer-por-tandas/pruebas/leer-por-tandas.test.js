import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerPorTandas } from '../leer-por-tandas.js';
import { tablaDe } from './ayudantes.js';

for (const [cuantas, tandas] of [[0, [[0, 999]]], [1, [[0, 999]]], [999, [[0, 999]]], [1000, [[0, 999], [1000, 1999]]], [1001, [[0, 999], [1000, 1999]]], [2300, [[0, 999], [1000, 1999], [2000, 2999]]]]) {
  test(`pide por tandas de 1000 hasta agotarlas: ${cuantas} filas`, async () => {
    const tabla = tablaDe(cuantas);
    const { data, error } = await leerPorTandas(tabla.consulta);
    assert.deepEqual([data, error, tabla.pedidas], [tabla.filas, null, tandas]);
  });
}

test('si una tanda falla, da su error y nada más', async () => {
  const tabla = tablaDe(2300, 1000);
  assert.deepEqual([await leerPorTandas(tabla.consulta), tabla.pedidas.length], [{ data: null, error: { message: 'no deja' } }, 2]);
});
