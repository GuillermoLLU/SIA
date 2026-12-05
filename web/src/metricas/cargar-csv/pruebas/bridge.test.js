import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avanceDelBridge, cancelarEnElBridge, subirAlBridge } from '../ayudantes-bridge.js';

test('sube el fichero tal cual, como CSV, con su nombre escapado y su señal para cortarlo', async () => {
  const pedidas = [], fichero = { name: 'mi consulta&1.csv' }, senal = {};
  await subirAlBridge(async (ruta, opciones) => { pedidas.push([ruta, opciones]); return {}; }, fichero, senal);
  assert.deepEqual(pedidas, [['/metrics/csv?name=mi%20consulta%261.csv', { method: 'POST', body: fichero, type: 'text/csv', signal: senal }]]);
});

test('el avance es el del bridge', async () => {
  assert.deepEqual(await avanceDelBridge(async (ruta) => ({ progress: { ruta } })), { ruta: '/metrics/progress' });
});

test('cancelar se lo pide al bridge', async () => {
  const pedidas = [];
  await cancelarEnElBridge(async (ruta, opciones) => { pedidas.push([ruta, opciones]); return {}; });
  assert.deepEqual(pedidas, [['/metrics/cancel', { method: 'POST' }]]);
});
