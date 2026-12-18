import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { HASTA_EL_ANALISIS } from './constantes.js';

test('al abrir Escalar de una crítica mía se ve que falta la evaluación de mayor incidente', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1', { priority: 'CRITICAL', worklog: HASTA_EL_ANALISIS })], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  const { status, body } = await pedir('/issues/INC1/escalate', { token });
  assert.deepEqual([status, body.check.missing, body.draft], [200, ['¿Es mayor incidente?'], null]);
});
