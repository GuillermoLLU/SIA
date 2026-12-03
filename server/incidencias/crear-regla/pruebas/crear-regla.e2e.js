import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { REGLA_NUEVA } from '../../compartido/pruebas/constantes.js';

test('una regla nueva de priorización se guarda en la base', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t);
  assert.deepEqual(await pedir('/backlog/rules', { token, metodo: 'POST', cuerpo: { name: 'Urgencias 😀', criteria: ['critical', 'age'] } }), { status: 200, body: { id: REGLA_NUEVA } });
  assert.deepEqual(llamadas(), [{ funcion: 'platform_save_rule', argumentos: { p_rule: null, p_name: 'Urgencias 😀', p_criteria: ['critical', 'age'] } }]);
});
