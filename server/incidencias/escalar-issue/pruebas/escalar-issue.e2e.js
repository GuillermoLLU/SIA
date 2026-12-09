import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { ESCALADO, HASTA_EL_ANALISIS } from './constantes.js';

test('confirmar Escalar con las notas y el motivo: se escala, con su nota y los antecedentes (sin Remedy, en SIA)', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1', { worklog: HASTA_EL_ANALISIS })], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  const r = await pedir('/issues/INC1/escalate', { token, metodo: 'POST', cuerpo: ESCALADO });
  assert.deepEqual([r.status, r.body.ok, r.body.sent, r.body.note, r.body.background], [200, true, false, true, 'added']);
});
