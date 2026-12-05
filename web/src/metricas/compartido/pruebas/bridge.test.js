import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avanceDelBridge } from '../ayudantes-bridge.js';
import { pedirAlBridge } from './ayudantes.js';

test('el avance es el que da el bridge en GET /metrics/progress', async () => {
  assert.deepEqual(await avanceDelBridge(pedirAlBridge), { ruta: '/metrics/progress' });
});
