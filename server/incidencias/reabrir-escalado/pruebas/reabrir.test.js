import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoEnMemoria, issue, jiraFalso, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { NOTA_NUEVA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { reabrirEscalado } from '../ayudantes.js';

const ESCALADA = issue('INC1', { status: 'PENDING', vendorTicket: 'ITD: ERA-1', assignee: 'ANA LOPEZ' });
const RESUELTO = { key: 'ERA-1', status: 'Resuelto', done: true };
const REABRIR = [{ id: '7', name: 'Reabrir', to: { name: 'Abierto', category: 'new' } }];
const piezas = (cambios = {}) => {
  const miradas = [];
  return {
    miradas, foto: fotoEnMemoria([ESCALADA]), platform: plataformaFalsa({ platform_issue_claims: [], platform_add_issue_note: NOTA_NUEVA }), enRemedy: { anotar: async () => true },
    jira: jiraFalso({ tickets: { 'ERA-1': RESUELTO }, transiciones: REABRIR }), jiraComenta: () => true, mirarLosJira: async () => { miradas.push(1); }, ...cambios,
  };
};
const MOTIVO = { reason: ' Sigue sin imprimir ' };
const rechazo = (promesa, estado, texto) => assert.rejects(promesa, (e) => e.status === estado && e.message === texto);

test('reabrir un escalado resuelto: la transición de reabrir y el comentario en Jira, la nota y el vigía lo vuelve a mirar', async () => {
  const p = piezas();
  assert.deepEqual(await reabrirEscalado(p, QUIEN, 'INC1', MOTIVO), { ok: true, key: 'ERA-1', jira: 'reopened', status: 'Abierto' });
  assert.deepEqual(p.jira.hechas, [['transicionar', 'ERA-1', '7'], ['comentar', 'ERA-1', 'Reabierto por soporte (INC1): la solución no resuelve la incidencia.\n\nSigue sin imprimir']]);
  assert.deepEqual(p.platform.llamadas.at(-1)[2], { p_issue: 'INC1', p_body: 'Reabierto el escalado ERA-1 (pasa a Abierto): Sigue sin imprimir', p_visibility: 'internal', p_tag: 'ACTUALIZAR ESCALADO' });
  assert.equal(p.miradas.length, 1);
});

test('sin comentar en Jira: solo la nota; si el comentario o la nota fallan en Remedy, se dice', async () => {
  const sin = piezas({ jiraComenta: () => false });
  assert.deepEqual(await reabrirEscalado(sin, QUIEN, 'INC1', MOTIVO), { ok: true, key: 'ERA-1', jira: 'skipped' });
  assert.deepEqual([sin.jira.hechas, sin.platform.llamadas.at(-1)[2].p_body], [[], 'Reabierto el escalado ERA-1: Sigue sin imprimir']);
  const fallan = piezas({ jira: jiraFalso({ tickets: { 'ERA-1': RESUELTO }, transiciones: REABRIR, fallaAlComentar: new Error('no') }), enRemedy: { anotar: async () => { throw new Error('caído'); } } });
  assert.equal((await reabrirEscalado(fallan, QUIEN, 'INC1', MOTIVO)).warning, 'Reabierto, pero no se pudo comentar en ERA-1: no Nota guardada en SIA, pero no en Remedy: caído');
});

test('no se reabre: sin motivo, sin Jira, no pendiente, sin Jira configurado, que no existe, no resuelto o sin transición', async () => {
  for (const malo of [null, {}, { reason: ' ' }, { reason: 3 }, { reason: 'x'.repeat(20_001) }]) await rechazo(reabrirEscalado(piezas(), QUIEN, 'INC1', malo), 400, 'Escribe por qué no convence la solución.');
  const con = (cambios) => piezas({ foto: fotoEnMemoria([{ ...ESCALADA, ...cambios }]) });
  await rechazo(reabrirEscalado(con({ vendorTicket: 'llamado' }), QUIEN, 'INC1', MOTIVO), 409, 'Esta incidencia no lleva un Jira en su número de proveedor.');
  await rechazo(reabrirEscalado(con({ status: 'IN_PROGRESS' }), QUIEN, 'INC1', MOTIVO), 409, 'Solo se reabre el escalado de una incidencia pendiente.');
  await rechazo(reabrirEscalado(piezas({ jira: jiraFalso({ listo: false }) }), QUIEN, 'INC1', MOTIVO), 409, 'Para reabrirlo hay que mirarlo en Jira: configura Jira en ⚙️ Credenciales → Jira o enciende el Sandbox.');
  await rechazo(reabrirEscalado(piezas({ jira: jiraFalso() }), QUIEN, 'INC1', MOTIVO), 409, 'ERA-1 no existe en Jira (o no se puede ver).');
  await rechazo(reabrirEscalado(piezas({ jira: jiraFalso({ tickets: { 'ERA-1': { key: 'ERA-1', status: 'En curso', done: false } } }) }), QUIEN, 'INC1', MOTIVO), 409, 'ERA-1 no está resuelto (En curso): no hay nada que reabrir.');
  const sinTransicion = piezas({ jira: jiraFalso({ tickets: { 'ERA-1': RESUELTO }, transiciones: [] }) });
  await rechazo(reabrirEscalado(sinTransicion, QUIEN, 'INC1', MOTIVO), 409, 'ERA-1 no tiene ninguna transición para volver a abrirlo.');
  assert.equal(sinTransicion.platform.llamadas.filter(([, f]) => f === 'platform_add_issue_note').length, 0);
  await rechazo(reabrirEscalado(con({ assignee: 'LUIS' }), QUIEN, 'INC1', MOTIVO), 403, 'Solo puedes reabrir el escalado de tus incidencias.');
});
