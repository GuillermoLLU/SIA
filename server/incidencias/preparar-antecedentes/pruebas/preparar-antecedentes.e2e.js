import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('el plan de los antecedentes pide antes la recurrencia', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1')], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  assert.deepEqual(await pedir('/issues/INC1/background/plan', { token, metodo: 'POST', cuerpo: { to: ['INC2'], days: 90 } }), {
    status: 409, body: { error: 'Primero, la recurrencia: relaciónala o marca «Sin recurrencia».' },
  });
});
