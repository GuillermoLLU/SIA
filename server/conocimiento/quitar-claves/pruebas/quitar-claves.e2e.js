import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_E2E, GESTORA } from '../../compartido/pruebas/constantes.js';
import { ALTA } from './constantes.js';

test('al borrar a una persona, su clave de poder sale de la base y de la instancia', E2E, async (t) => {
  const { pedir, token, estado } = await abrirBridge(t, GESTORA, { base: BASE_E2E });
  const { body: { user } } = await pedir('/users', { token, metodo: 'POST', cuerpo: ALTA });
  assert.equal(estado().base.length, 1);
  assert.deepEqual(await pedir(`/users/${user.id}`, { token, metodo: 'DELETE' }), { status: 200, body: { ok: true } });
  assert.deepEqual(estado(), { personas: [], base: [] });
});
