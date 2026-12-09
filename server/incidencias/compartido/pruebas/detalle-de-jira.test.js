import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detalleOPorQue, enlaceAlTicket } from '../detalle-de-jira.js';
import { jiraFalso } from './ayudantes.js';

test('el enlace a un ticket en el Jira configurado; sin Jira, nada', () => {
  assert.equal(enlaceAlTicket('https://jira.test//', 'ERA-1'), 'https://jira.test/browse/ERA-1');
  assert.equal(enlaceAlTicket('', 'ERA-1'), '');
});

test('el detalle de un ticket, o por qué no: que no existe o el error de Jira', async () => {
  const jira = jiraFalso({ tickets: { 'ERA-1': { key: 'ERA-1' }, 'ERA-2': new Error('No se llega a Jira') } });
  assert.deepEqual(await detalleOPorQue(jira, 'ERA-1'), { jira: { key: 'ERA-1' } });
  assert.deepEqual(await detalleOPorQue(jira, 'ERA-9'), { jira: null, jiraError: 'ERA-9 no existe en Jira (o no se puede ver).' });
  assert.deepEqual(await detalleOPorQue(jira, 'ERA-2'), { jira: null, jiraError: 'No se llega a Jira' });
});
