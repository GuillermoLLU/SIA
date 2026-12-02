import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e-chat.js';

test('los permisos que pide y el paso a «Auto» se aceptan sin preguntar; otra petición se niega', E2E, async (t) => {
  const { contado, hasta, hastaCopilot, decirGuion } = await abrirChat(t);
  await hasta(({ type }) => type === 'started');
  decirGuion([['permission.requested', { requestId: 'P1' }], { id: 70, method: 'autoModeSwitch.request' }, { id: 71, method: 'hooks.invoke' }]);
  assert.deepEqual((await hastaCopilot(({ method }) => method === 'session.permissions.handlePendingPermissionRequest')).params.result, { kind: 'approve-once' });
  assert.equal((await hastaCopilot(({ id, method }) => id === 70 && !method)).result, 'yes');
  assert.equal((await hastaCopilot(({ id, method }) => id === 71 && !method)).error.code, -32601);
  assert.equal(contado.some(({ type }) => type === 'ask'), false);
});
