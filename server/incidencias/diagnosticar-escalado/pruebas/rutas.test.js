import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoEnMemoria, issue, jiraFalso, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaDiagnosticarEscalado } from '../rutas.js';

test('por la ruta: lo que responde; una que no es una issue no existe; lo que no es JSON no vale', async (t) => {
  const url = await servirComo(t, rutaDiagnosticarEscalado({ foto: fotoEnMemoria([issue('INC1')]), platform: plataformaFalsa({ platform_issue_claims: [] }), enRemedy: {}, jira: jiraFalso(), jiraComenta: () => false, mirarLosJira: async () => {} }));
  assert.deepEqual(await pedir(`${url}/INC1/diagnose`, 'POST', { text: 'x' }), { status: 403, body: { error: 'Solo puedes diagnosticar tus incidencias.' } });
  assert.deepEqual(await pedir(`${url}/x/diagnose`, 'POST', { text: 'x' }), { status: 404, body: { error: 'No existe.' } });
  assert.deepEqual(await pedir(`${url}/INC1/diagnose`, 'POST', '{'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

test('por la ruta: diagnosticada', async (t) => {
  const url = await servirComo(t, rutaDiagnosticarEscalado({ foto: fotoEnMemoria([issue('INC1', { assignee: 'ANA LOPEZ' })]), platform: plataformaFalsa({ platform_issue_claims: [], platform_add_issue_note: 9 }), enRemedy: { anotar: async () => false } }));
  assert.deepEqual(await pedir(`${url}/INC1/diagnose`, 'POST', { text: 'x' }), { status: 200, body: { ok: true, started: false } });
});
