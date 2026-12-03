import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { REGLA_NUEVA } from '../../compartido/pruebas/constantes.js';

test('borrar una regla de priorización se lo pide a la base', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t);
  assert.deepEqual(await pedir(`/backlog/rules/${REGLA_NUEVA}`, { token, metodo: 'DELETE' }), { status: 200, body: { ok: true } });
  assert.deepEqual(llamadas(), [{ funcion: 'platform_delete_rule', argumentos: { p_rule: REGLA_NUEVA } }]);
});
