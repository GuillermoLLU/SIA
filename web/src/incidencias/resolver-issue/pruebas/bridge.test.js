import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirEnElBridge, adjuntarImagen, guardarBorrador, quitarImagen, resolverEnElBridge, verImagen } from '../ayudantes-bridge.js';

test('cada llamada va a la ruta de su issue, con su método y lo que lleva', async () => {
  const llamadas = [];
  const api = async (ruta, opciones) => { llamadas.push([ruta, opciones]); return 'hecho'; };
  assert.deepEqual(await Promise.all([
    abrirEnElBridge(api, 'INC 1/x'),
    guardarBorrador(api, 'INC1', { note: 'n' }),
    adjuntarImagen(api, 'INC1', { name: 'a' }),
    verImagen(api, 'INC1', 2),
    quitarImagen(api, 'INC1', 3),
    resolverEnElBridge(api, 'INC1', { category: 'bug' }),
  ]), ['hecho', 'hecho', 'hecho', 'hecho', 'hecho', 'hecho']);
  assert.deepEqual(llamadas, [
    ['/issues/INC%201%2Fx/resolve', undefined],
    ['/issues/INC1/draft', { method: 'PUT', body: { note: 'n' } }],
    ['/issues/INC1/draft/file', { method: 'PUT', body: { name: 'a' } }],
    ['/issues/INC1/draft/file/2', undefined],
    ['/issues/INC1/draft/file/3', { method: 'DELETE' }],
    ['/issues/INC1/resolve', { method: 'POST', body: { category: 'bug' } }],
  ]);
});
