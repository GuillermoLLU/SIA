import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E } from '../../compartido/pruebas/constantes.js';

test('una ruta de Métricas solo se abre a quien tiene la vista; sin ella, 403', E2E, async (t) => {
  const [conVista, sinVista] = await Promise.all([
    abrirBridge(t, { id: 'u1', email: 'e2e@sia.test', name: 'Elena', views: ['metrics'] }),
    abrirBridge(t, { id: 'u2', email: 'e2e@sia.test', name: 'Luis', views: ['chat', 'links'] }),
  ]);
  assert.deepEqual(await conVista.pedir('/metrics/progress', { token: conVista.token }), { status: 200, body: { progress: null } });
  assert.deepEqual(await sinVista.pedir('/metrics/progress', { token: sinVista.token }), { status: 403, body: { error: 'No tienes acceso a esto.' } });
});
