import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { groupEscalations, vendorWith, linkValues, linkNote, jiraComment } from './escalation-link.js';
import { createJira as createClient } from '../metrics/jira.js';
import { createJira as createFakeJira } from '../entorno-falso/jira/jira.js';
import { createHandler } from '../entorno-falso/jira/http.js';

test('los escalados de su grupo: cada clave una vez, con las que la llevan; ella misma no cuenta', () => {
  const me = { id: 'INC1', vendorTicket: 'SISUPAC-1' };
  const members = [me, { id: 'INC2', status: 'PENDING', vendorTicket: 'ITD: SISUPAC-1; SGAEWM-2' }, { id: 'INC3', status: 'ASSIGNED', vendorTicket: 'via correo' }, { id: 'INC4', status: 'RESOLVED', vendorTicket: 'SGAEWM-2' }];
  assert.deepEqual(groupEscalations(me, members), [
    { key: 'SISUPAC-1', from: [{ id: 'INC2', status: 'PENDING' }], linked: true },
    { key: 'SGAEWM-2', from: [{ id: 'INC2', status: 'PENDING' }, { id: 'INC4', status: 'RESOLVED' }], linked: false },
  ]);
  assert.deepEqual(groupEscalations(me, []), []);
});

test('vincular: la clave delante del número de proveedor (si no cabe, sola y lo de antes a la nota) y Pendiente de proveedor', () => {
  assert.equal(vendorWith('', 'A-1'), 'A-1');
  assert.equal(vendorWith('ITS: B-2', 'A-1'), 'A-1; ITS: B-2');
  const long = 'x'.repeat(48);
  assert.equal(vendorWith(long, 'A-1'), 'A-1');
  assert.deepEqual(linkValues({ vendorTicket: null }, 'A-1'), { 'Vendor Ticket Number': 'A-1', Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd' });
  const esc = { key: 'A-1', from: [{ id: 'INC2' }] };
  assert.equal(linkNote(esc, ''), 'Vinculada al escalado A-1, el de su grupo de recurrencia (lo lleva INC2): no se vuelve a escalar.');
  assert.match(linkNote(esc, long), / Número de proveedor anterior: x{48}\.$/);
  assert.equal(jiraComment({ id: 'INC1', center: '100', text: 'Lento' }, 'BR-SAO PAULO'), 'Se vincula INC1 (BR-SAO PAULO): mismo problema, del mismo grupo de recurrencia en Remedy. Lento');
});

test('el detalle de un ticket y comentarlo, por la API de Jira (contra el Jira falso); sin Jira, el aviso', async (t) => {
  const data = { issues: [{ id: '1', key: 'SISUARCH-5', fields: {
    summary: 'Lentitud', status: { name: 'En Cartera', statusCategory: { key: 'new' } }, priority: { name: 'High' }, issuetype: { name: 'Incidencia' }, project: { key: 'SISUARCH', name: 'Sisu Arch' },
    created: '2026-11-01T10:00:00.000+0100', updated: '2026-11-02T10:00:00.000+0100', description: 'Va lento',
    comment: { comments: [1, 2, 3, 4, 5, 6].map((n) => ({ author: { displayName: `P${n}` }, body: `c${n}`, created: `2026-11-0${n}T10:00:00.000+0100` })) },
    customfield_18260: { name: 'equipo-sisu' } }, changelog: { histories: [] } }], aliases: { 'SISUPAC-1': 'SISUARCH-5' } };
  const server = http.createServer(createHandler({ jira: createFakeJira(data), tokens: { e: { name: 'e', displayName: 'E', access: 'write' } }, save: () => {} }));
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  t.after(() => server.close());
  const jira = createClient({ config: () => ({ baseUrl: `http://127.0.0.1:${server.address().port}`, token: 'e' }) });
  const d = await jira.detail('SISUPAC-1');
  assert.deepEqual([d.key, d.summary, d.status, d.done, d.team, d.created, d.total, d.comments.map((c) => c.text)], ['SISUARCH-5', 'Lentitud', 'En Cartera', false, 'equipo-sisu', '2026-11-01 10:00:00', 6, ['c6', 'c5', 'c4', 'c3', 'c2']]);
  assert.equal(await jira.detail('NOPE-1'), null);
  assert.ok((await jira.comment('SISUARCH-5', 'Se vincula INC1')).id);
  assert.equal((await jira.detail('SISUARCH-5')).comments[0].text, 'Se vincula INC1');
  await assert.rejects(createClient({ config: () => ({ baseUrl: '', token: '' }) }).detail('A-1'), /enciende el Sandbox/);
});

test('un escalado en estado final: terminado en Jira, con fecha de resolución, o descartado o cancelado', async () => {
  const { isFinal } = await import('./escalation-link.js');
  assert.deepEqual([
    isFinal({ status: 'En Cartera', done: false, resolved: '' }), isFinal({ status: 'Accepted', done: true, resolved: '2026-12-07 09:31:00' }),
    isFinal({ status: 'Discarded', done: false, resolved: '' }), isFinal({ status: 'Cancelado', done: false, resolved: '' }), isFinal(null),
  ], [false, true, true, true, false]);
});

test('el comentario de cierre: el último del equipo hasta que se resolvió, no los de soporte (reclamar, reabrir, vincular)', async () => {
  const { closingComment, diagnosisFromJira } = await import('./escalation-link.js');
  const detail = { resolved: '2026-12-07 18:17:39', comments: [
    { by: 'Escritura', at: '2026-12-07 19:00:00', text: 'Reclamación de soporte por INC1: ¿algo?' },
    { by: 'Luis', at: '2026-12-07 18:30:00', text: 'Ojo, también en otro centro' },
    { by: 'Escritura', at: '2026-12-07 18:10:00', text: 'Reclamación de soporte por INC1: ¿novedades?' },
    { by: 'Luis', at: '2026-12-07 18:00:00', text: 'Era el filtro de la consulta: corregido' },
  ] };
  assert.equal(closingComment(detail).text, 'Era el filtro de la consulta: corregido', 'el de después de resolverse no es el de cierre');
  assert.equal(diagnosisFromJira(detail), 'Era el filtro de la consulta: corregido');
  assert.equal(closingComment({ resolved: '', comments: [{ by: 'E', at: 'x', text: 'Se vincula INC2 (centro 1): mismo problema' }] }), null);
  assert.equal(diagnosisFromJira(null), '');
});
