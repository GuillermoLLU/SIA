import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { NOTA_NUEVA } from '../../compartido/pruebas/constantes.js';

test('los antecedentes marcados quedan como nota de antecedentes en la base', E2E, async (t) => {
  const issues = [issue('INC1', { module: 'EWMS' }), issue('INC6', { module: 'EWMS', status: 'CLOSED', related: 'INC7', text: 'Sorter parado' })];
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues });
  assert.deepEqual(await pedir('/issues/INC1/recurrence/background', { token, metodo: 'POST', cuerpo: { parents: ['INC6'] } }), { status: 200, body: { id: NOTA_NUEVA } });
  assert.equal(llamadas().at(-1).argumentos.p_body, 'Antecedentes en Remedy: INC6 (Sorter parado).');
});
