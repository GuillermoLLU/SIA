import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoEnMemoria, issue, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { NOTA_NUEVA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { diagnosticar } from '../ayudantes.js';

const ESCALADA = issue('INC1', { status: 'PENDING', vendorTicket: 'ITD: ERA-1', assignee: 'ANA LOPEZ' });
const enRemedyFalso = (fallo) => {
  const hechas = [];
  return { hechas, anotar: async () => true, cambiar: async (id, valores) => { if (fallo) throw fallo; hechas.push([id, valores]); return true; } };
};
const piezas = (issues = [ESCALADA], enRemedy = enRemedyFalso()) => ({ foto: fotoEnMemoria(issues), platform: plataformaFalsa({ platform_issue_claims: [], platform_add_issue_note: NOTA_NUEVA }), enRemedy });

test('el de un escalado: «Diagnóstico del escalado de …» (si se ha borrado, se pone) y vuelve a En curso a su nombre', async () => {
  const p = piezas();
  assert.deepEqual(await diagnosticar(p, QUIEN, 'INC1', { text: ' Corregido en la 3.2 ' }), { ok: true, started: true });
  assert.deepEqual(p.platform.llamadas.at(-1)[2], { p_issue: 'INC1', p_body: 'Diagnóstico del escalado de ERA-1: Corregido en la 3.2', p_visibility: 'internal', p_tag: 'DIAGNOSTICO' });
  assert.deepEqual(p.enRemedy.hechas, [['INC1', { Status: 'In Progress' }]]);
});

test('sin responsable en Remedy (cogida en SIA), pasa a nombre de quien diagnostica; sin Jira, el texto tal cual', async () => {
  const sinNadie = { ...ESCALADA, assignee: '', vendorTicket: '' };
  const p = { ...piezas([sinNadie]), platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: QUIEN.user.id }], platform_add_issue_note: NOTA_NUEVA }) };
  await diagnosticar(p, QUIEN, 'INC1', { text: ' Era la red ' });
  assert.equal(p.platform.llamadas.at(-1)[2].p_body, 'Era la red');
  assert.deepEqual(p.enRemedy.hechas, [['INC1', { Status: 'In Progress', Assignee: 'Ana López' }]]);
});

test('una que se trabaja no cambia de estado; si Remedy no la cambia, se dice', async () => {
  const p = piezas([{ ...ESCALADA, status: 'IN_PROGRESS' }]);
  assert.deepEqual(await diagnosticar(p, QUIEN, 'INC1', { text: 'x' }), { ok: true, started: false });
  assert.deepEqual(p.enRemedy.hechas, []);
  assert.deepEqual(await diagnosticar(piezas(undefined, enRemedyFalso(new Error('no'))), QUIEN, 'INC1', { text: 'x' }), { ok: true, started: false, warning: 'Diagnóstico anotado, pero no pasó a En curso en Remedy: no' });
  const sinNota = { ...enRemedyFalso(), anotar: async () => { throw new Error('caído'); } };
  assert.equal((await diagnosticar(piezas([{ ...ESCALADA, status: 'IN_PROGRESS' }], sinNota), QUIEN, 'INC1', { text: 'x' })).warning, 'Nota guardada en SIA, pero no en Remedy: caído');
});

test('no se diagnostica: sin texto (o largo), de otra persona o ya cerrada', async () => {
  for (const malo of [null, {}, { text: ' ' }, { text: 7 }, { text: 'x'.repeat(20_001) }]) await assert.rejects(diagnosticar(piezas(), QUIEN, 'INC1', malo), (e) => e.status === 400 && e.message === 'Escribe el diagnóstico.');
  await assert.rejects(diagnosticar(piezas([{ ...ESCALADA, assignee: 'LUIS' }]), QUIEN, 'INC1', { text: 'x' }), (e) => e.status === 403 && e.message === 'Solo puedes diagnosticar tus incidencias.');
  await assert.rejects(diagnosticar(piezas([{ ...ESCALADA, status: 'RESOLVED' }]), QUIEN, 'INC1', { text: 'x' }), (e) => e.status === 409 && e.message === 'Esta incidencia ya está resuelta o cerrada.');
});
