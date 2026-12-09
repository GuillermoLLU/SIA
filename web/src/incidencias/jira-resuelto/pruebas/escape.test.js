import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEL_JIRA, montar } from './ayudantes.js';
import { SU_JIRA } from './constantes.js';

test('Escape cierra la ventana', async (t) => {
  const { sucesos } = await montar(t, 'diagnose', { [DEL_JIRA]: () => ({ status: 200, body: SU_JIRA }) });
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.deepEqual(sucesos, [['cerrada']]);
});
