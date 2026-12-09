import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('sin Remedy, su grupo no tiene antecedentes que registrar', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1', { parent: 'INC2', children: [] })], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  assert.deepEqual(await pedir('/issues/INC1/background/register', { token, metodo: 'POST', cuerpo: {} }), {
    status: 409, body: { error: 'Su grupo no tiene incidencias resueltas ni cerradas: búscalos.' },
  });
});
