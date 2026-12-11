import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { MOTIVO } from './constantes.js';

test('traspasar varias issues a un compañero se lo pide a la base una a una y dice cómo ha ido cada una', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC1'), issue('INC2', { sisu: true })] });
  assert.deepEqual(await pedir('/issues/transfer', { token, metodo: 'POST', cuerpo: { ids: ['INC1', 'INC2'], to: LUIS.id, comment: MOTIVO } }), { status: 200, body: { results: [{ id: 'INC1' }, { id: 'INC2' }] } });
  assert.deepEqual(llamadas(), [
    { funcion: 'platform_transfer_issue', argumentos: { p_issue: 'INC1', p_to: LUIS.id, p_comment: MOTIVO, p_origin: 'SGA' } },
    { funcion: 'platform_transfer_issue', argumentos: { p_issue: 'INC2', p_to: LUIS.id, p_comment: MOTIVO, p_origin: 'SISU' } },
  ]);
});
