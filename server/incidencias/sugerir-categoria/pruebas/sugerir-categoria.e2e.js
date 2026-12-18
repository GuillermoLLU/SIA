import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { conCopilotFalso } from './ayudantes-e2e.js';
import { CON_DIAGNOSTICO } from './constantes.js';

test('al pedir la categoría de una issue mía con diagnóstico, SIA pregunta a Copilot y da la que propone, de la lista de su ticket', E2E, async (t) => {
  const cogidas = ['INC1', 'INC2', 'INC3'].map((issue_id) => ({ issue_id, user_id: ANA.id }));
  const issues = [issue('INC1', { worklog: CON_DIAGNOSTICO }), issue('INC2', { worklog: CON_DIAGNOSTICO, service: 'USER_SERVICE_REQUEST' }), issue('INC3')];
  const { pedir, token } = await abrirConIncidencias(t, { issues, plataforma: { cogidas }, entorno: conCopilotFalso(t) });
  const sugerida = (id) => pedir(`/issues/${id}/resolve/suggestion`, { token });
  assert.deepEqual(await sugerida('INC1'), { status: 200, body: { category: 'ALMACENAMIENTO', reason: 'Propuesta de la prueba.' } });
  assert.deepEqual(await sugerida('INC2'), { status: 200, body: { category: 'CANCEL Y CIERRES', reason: 'Propuesta de la prueba.' } });
  assert.deepEqual(await sugerida('INC3'), { status: 200, body: { category: null, reason: 'Sin diagnóstico ni resolución, no hay en qué basarse.' } });
});
