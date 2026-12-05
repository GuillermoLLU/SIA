import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sinRepetir } from './sin-repetir.js';
import { vaciarColas } from './pruebas/ayudantes-dom.js';

test('mientras la acción está en curso, pulsar otra vez no la repite; al acabar, sí', async () => {
  const pendientes = [];
  const accion = sinRepetir(() => new Promise((acabar) => pendientes.push(acabar)));
  accion();
  accion();
  assert.equal(pendientes.length, 1);
  pendientes[0]();
  await vaciarColas();
  accion();
  assert.equal(pendientes.length, 2);
});

test('lo que se le pasa llega a la acción', async () => {
  const recibidos = [];
  const accion = sinRepetir(async (...datos) => { recibidos.push(datos); });
  accion('a', 2);
  await vaciarColas();
  accion();
  assert.deepEqual(recibidos, [['a', 2], []]);
});
