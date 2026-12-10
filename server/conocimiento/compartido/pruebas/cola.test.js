import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as otraVuelta } from 'node:timers/promises';
import { enCola } from '../cola.js';

test('las tareas van de una en una, en el orden en que llegan', async () => {
  const pasos = [];
  const freno = Promise.withResolvers();
  const primera = enCola(async () => { await freno.promise; pasos.push('primera'); });
  const segunda = enCola(async () => { pasos.push('segunda'); });
  await otraVuelta();
  assert.deepEqual(pasos, []);
  freno.resolve();
  await Promise.all([primera, segunda]);
  assert.deepEqual(pasos, ['primera', 'segunda']);
});

test('la que falla devuelve su error y la siguiente se hace igual', async () => {
  const fallo = new Error('la base no responde');
  const [primera, segunda] = [enCola(async () => { throw fallo; }), enCola(async () => 'hecha')];
  await assert.rejects(primera, fallo);
  assert.equal(await segunda, 'hecha');
});
