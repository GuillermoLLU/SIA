import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearVectorizar } from '../vectorizar.js';
import { modeloQueApunta } from './ayudantes.js';

for (const texto of ['hola ñ 😀', '']) {
  test(`da el vector de ${JSON.stringify(texto)} con su prefijo, en JSON`, async () => {
    const { cargar, pedidos } = modeloQueApunta();
    assert.equal(await crearVectorizar(cargar)('query', texto), '[0.5,-1]');
    assert.deepEqual(pedidos, [[`query: ${texto}`, { pooling: 'mean', normalize: true }]]);
  });
}

test('el modelo se carga una sola vez, aunque se pidan varios a la vez', async () => {
  const { cargar, cargas } = modeloQueApunta();
  const vectorizar = crearVectorizar(cargar);
  await Promise.all([vectorizar('query', 'a'), vectorizar('passage', 'b')]);
  await vectorizar('query', 'c');
  assert.equal(cargas.length, 1);
});

test('no se carga hasta que hace falta', () => {
  const { cargar, cargas } = modeloQueApunta();
  crearVectorizar(cargar);
  assert.equal(cargas.length, 0);
});

test('si el modelo no carga lo dice, y lo vuelve a intentar la próxima vez', async () => {
  const { cargar, cargas } = modeloQueApunta({ fallaLaPrimera: true });
  const vectorizar = crearVectorizar(cargar);
  await assert.rejects(vectorizar('query', 'a'), { message: 'sin red' });
  assert.equal(await vectorizar('query', 'a'), '[0.5,-1]');
  assert.equal(cargas.length, 2);
});
