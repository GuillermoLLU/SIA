import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buscarEnElBridge, detalleDelBridge, notaEnElBridge, planDelBridge, relacionarEnElBridge } from '../ayudantes-bridge.js';

test('buscar, el plan, relacionar, las notas y el detalle, por sus rutas en el bridge', async () => {
  const llamadas = [];
  const api = async (...argumentos) => { llamadas.push(argumentos); return 'hecho'; };
  await buscarEnElBridge(api, 'recurrence', 'INC 5', null);
  await buscarEnElBridge(api, 'background', 'INC5', { center: '', module: 'PACKING', q: 'pda rota', days: 30 });
  await planDelBridge(api, 'recurrence', 'INC5', { to: ['INC1'] });
  await relacionarEnElBridge(api, 'background', 'INC5', { to: ['INC1'] });
  await notaEnElBridge(api, 'INC5', 'recurrence/none');
  await notaEnElBridge(api, 'INC5', 'background/none', { days: 7 });
  assert.equal(await detalleDelBridge(api, 'INC1'), 'hecho');
  assert.deepEqual(llamadas, [
    ['/issues/INC%205/recurrence'], ['/issues/INC5/background?center=&module=PACKING&q=pda+rota&days=30'],
    ['/issues/INC5/recurrence/plan', { method: 'POST', body: { to: ['INC1'] } }], ['/issues/INC5/background', { method: 'POST', body: { to: ['INC1'] } }],
    ['/issues/INC5/recurrence/none', { method: 'POST', body: {} }], ['/issues/INC5/background/none', { method: 'POST', body: { days: 7 } }], ['/issues/INC1/detail'],
  ]);
});
