import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoEnMemoria, issue, jiraFalso, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaVerJiraDeLaIssue } from '../rutas.js';

test('por la ruta: el Jira de su escalado; una que no es una issue no existe', async (t) => {
  const url = await servirComo(t, rutaVerJiraDeLaIssue({ foto: { ...fotoEnMemoria([issue('INC1', { vendorTicket: 'ERA-1' })]), alDia: async () => {} }, jira: jiraFalso({ tickets: { 'ERA-1': { key: 'ERA-1', comments: [] } } }), jiraBase: () => '' }));
  assert.deepEqual(await pedir(`${url}/INC1/jira`, 'GET'), { status: 200, body: { key: 'ERA-1', jira: { key: 'ERA-1', comments: [] }, url: '', diagnosis: 'Diagnóstico del escalado de ERA-1: ', closing: null } });
  assert.deepEqual(await pedir(`${url}/x/jira`, 'GET'), { status: 404, body: { error: 'No existe.' } });
});

test('por la ruta: sin Jira en su número de proveedor, 404', async (t) => {
  const url = await servirComo(t, rutaVerJiraDeLaIssue({ foto: { ...fotoEnMemoria([issue('INC1')]), alDia: async () => {} }, jira: jiraFalso(), jiraBase: () => '' }));
  assert.deepEqual(await pedir(`${url}/INC1/jira`, 'GET'), { status: 404, body: { error: 'Esta incidencia no lleva un Jira en su número de proveedor.' } });
});
