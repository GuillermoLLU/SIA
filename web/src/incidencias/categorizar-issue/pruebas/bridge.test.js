import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guardarEnElBridge, verEnElBridge } from '../ayudantes-bridge.js';

test('ver y guardar la categorización de una issue, por su ruta en el bridge', async () => {
  const llamadas = [];
  const api = async (...argumentos) => { llamadas.push(argumentos); return 'hecho'; };
  assert.deepEqual([await verEnElBridge(api, 'INC 1'), await guardarEnElBridge(api, 'INC1', { title: 'x' }), llamadas], ['hecho', 'hecho', [['/issues/INC%201/categorization'], ['/issues/INC1/categorization', { method: 'PUT', body: { title: 'x' } }]]]);
});
