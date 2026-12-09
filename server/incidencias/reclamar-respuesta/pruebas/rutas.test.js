import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoEnMemoria, issue, jiraFalso, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaReclamarRespuesta } from '../rutas.js';

test('por la ruta: lo que responde; una que no es una issue no existe; lo que no es JSON no vale', async (t) => {
  const url = await servirComo(t, rutaReclamarRespuesta({ foto: fotoEnMemoria([issue('INC1')]), platform: plataformaFalsa({ platform_issue_claims: [] }), enRemedy: {}, jira: jiraFalso(), jiraComenta: () => false, mirarLosJira: async () => {} }));
  assert.deepEqual(await pedir(`${url}/INC1/chase`, 'POST', { note: 'x', message: 'y' }), { status: 409, body: { error: 'Solo se reclama respuesta en una incidencia pendiente.' } });
  assert.deepEqual(await pedir(`${url}/x/chase`, 'POST', { note: 'x', message: 'y' }), { status: 404, body: { error: 'No existe.' } });
  assert.deepEqual(await pedir(`${url}/INC1/chase`, 'POST', '{'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

test('por la ruta: reclamada en una pendiente', async (t) => {
  const url = await servirComo(t, rutaReclamarRespuesta({ foto: fotoEnMemoria([issue('INC1', { status: 'PENDING' })]), platform: plataformaFalsa({ platform_add_issue_note: 9 }), enRemedy: { anotar: async () => false }, jira: jiraFalso(), jiraComenta: () => false }));
  assert.deepEqual(await pedir(`${url}/INC1/chase`, 'POST', { note: 'x', message: 'y' }), { status: 200, body: { id: 9, remedy: false, jira: 'skipped' } });
});
