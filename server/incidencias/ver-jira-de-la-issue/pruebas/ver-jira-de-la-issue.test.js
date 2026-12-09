import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoEnMemoria, issue, jiraFalso } from '../../compartido/pruebas/ayudantes.js';
import { verJiraDeLaIssue } from '../ayudantes.js';

const RESUELTO = { key: 'ERA-1', status: 'Resuelto', done: true, comments: [{ by: 'Eva', at: '2026-12-02 10:00:00', text: 'Corregido en la 3.2' }] };
const piezas = (issues, cambios = {}) => ({ foto: { ...fotoEnMemoria(issues), alDia: async () => {} }, jira: jiraFalso({ tickets: { 'ERA-1': RESUELTO } }), jiraBase: () => 'https://jira.test', ...cambios });

test('su escalado: el detalle del Jira, el enlace, el diagnóstico que se propone y el comentario de cierre', async () => {
  assert.deepEqual(await verJiraDeLaIssue(piezas([issue('INC1', { vendorTicket: 'ITD: ERA-1; ERA-2' })]), 'INC1'), {
    key: 'ERA-1', jira: RESUELTO, url: 'https://jira.test/browse/ERA-1', diagnosis: 'Diagnóstico del escalado de ERA-1: Corregido en la 3.2', closing: RESUELTO.comments[0],
  });
});

test('sin detalle (no existe o falla): el porqué, sin diagnóstico ni comentario de cierre', async () => {
  const r = await verJiraDeLaIssue(piezas([issue('INC1', { vendorTicket: 'ERA-9' })], { jiraBase: () => '' }), 'INC1');
  assert.deepEqual(r, { key: 'ERA-9', jira: null, jiraError: 'ERA-9 no existe en Jira (o no se puede ver).', url: '', diagnosis: '', closing: null });
});

test('una que no está en la foto, o sin Jira en su número de proveedor: 404; busca en la foto puesta al día', async () => {
  await assert.rejects(verJiraDeLaIssue(piezas([]), 'INC1'), (e) => e.status === 404 && e.message === 'Esa incidencia ya no está en la foto.');
  await assert.rejects(verJiraDeLaIssue(piezas([issue('INC1', { vendorTicket: 'llamado' })]), 'INC1'), (e) => e.status === 404 && e.message === 'Esta incidencia no lleva un Jira en su número de proveedor.');
  let issues = [];
  const foto = { leer: () => ({ issues }), buscar: (id) => issues.find((i) => i.id === id) ?? null, alDia: async () => { issues = [issue('INC1', { vendorTicket: 'ERA-1' })]; } };
  assert.equal((await verJiraDeLaIssue(piezas([], { foto }), 'INC1')).key, 'ERA-1');
});
