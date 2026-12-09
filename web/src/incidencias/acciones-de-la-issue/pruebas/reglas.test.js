import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accionesDe, escaladaA, gruposDelMenu, jiraResuelto, pendienteDesde, quietud } from '../ayudantes-reglas.js';
import { AHORA, PENDIENTE } from './constantes.js';

test('pendiente de un tercero: reclamarle y, si es mía, traspasarla; si es de otro, reasignarla', () => {
  assert.deepEqual([accionesDe({ status: 'PENDING' }, true), accionesDe({ status: 'PENDING' }, false), accionesDe({ status: 'PENDING', priority: 'CRITICAL' }, true)], [['chase', 'transfer'], ['chase', 'reassign'], ['chase', 'transfer']]);
});

test('sin esperar a nadie: resolver, escalar y hablar con el centro; si es mía, además dividirla, traspasarla y devolverla', () => {
  assert.deepEqual(accionesDe({ status: 'IN_PROGRESS', priority: 'HIGH' }, true), ['resolve', 'escalate', 'call', 'contact', 'split', 'transfer', 'release']);
  assert.deepEqual(accionesDe({ status: 'ASSIGNED', priority: 'HIGH' }, false), ['resolve', 'escalate', 'call', 'contact']);
});

test('una crítica que no espera a nadie abre además un WAR-ROOM, sea o no mía; ninguna otra criticidad', () => {
  assert.deepEqual(accionesDe({ status: 'IN_PROGRESS', priority: 'CRITICAL' }, true), ['resolve', 'escalate', 'call', 'contact', 'warroom', 'split', 'transfer', 'release']);
  assert.deepEqual(accionesDe({ status: 'ASSIGNED', priority: 'CRITICAL' }, false), ['resolve', 'escalate', 'call', 'contact', 'warroom']);
  assert.deepEqual(['HIGH', 'MEDIUM', 'LOW', ''].map((priority) => accionesDe({ status: 'IN_PROGRESS', priority }, true).includes('warroom')), [false, false, false, false]);
});

test('el menú, en grupos y en su orden: hablar con el centro, el WAR-ROOM, dividirla y soltarla; dentro de cada uno, en el de las acciones; sin los grupos vacíos', () => {
  assert.deepEqual(gruposDelMenu(['release', 'call', 'split', 'contact', 'transfer', 'warroom']), [['call', 'contact'], ['warroom'], ['split'], ['release', 'transfer']]);
  assert.deepEqual(gruposDelMenu(['call', 'contact', 'transfer']), [['call', 'contact'], ['transfer']]);
  assert.deepEqual(gruposDelMenu([]), []);
});

test('a quién está escalada: al tercero de su motivo; si no lo dice, su motivo; si es el de escalada o no lo tiene, solo «Escalada»', () => {
  assert.deepEqual(['THIRD_PARTY_VENDOR_ACTION_REQD', 'SUPPLIER_DELIVERY', 'CLIENT_ACTION_REQUIRED', 'CUSTOMER_FOLLOW_UP_REQUIRED', 'REQUEST_SSGG', 'LOCAL_SITE_ACTION_REQUIRED'].map((reason) => escaladaA({ reason })),
    ['Escalada a Proveedor', 'Escalada a Proveedor', 'Escalada a Cliente', 'Escalada a Cliente', 'Escalada a SSGG', 'Escalada a Centro']);
  assert.deepEqual(['PURCHASE_ORDER_APPROVAL', 'ESCALATED_ACCORDING_TO_PROCEDURE', 'OTRO', ''].map((reason) => escaladaA({ reason })), ['Escalada · Aprobación de pedido', 'Escalada', 'Escalada', 'Escalada']);
});

test('desde cuándo espera: su último paso a Pendiente, se escriba como se escriba; sin ninguno, su último cambio', () => {
  const changes = [['2026-09-01 10:00', '', 'Pending'], ['2026-09-10 10:00', 'Pending', 'In Progress'], ['2026-09-15 08:30', 'In Progress', 'PENDING']];
  assert.deepEqual([pendienteDesde({ changes, modified: 'x' }), pendienteDesde({ changes: changes.slice(0, 2), modified: 'x' }), pendienteDesde({ changes: [['2026-09-01 10:00', '', 'ASSIGNED'], ['2026-09-02 10:00', '', 'Pendiente']], modified: '2026-09-20 09:00' }), pendienteDesde({ changes: [], modified: '2026-09-20 09:00' })],
    ['2026-09-15 08:30', '2026-09-01 10:00', '2026-09-20 09:00', '2026-09-20 09:00']);
});

test('los días sin moverse: de 0 a 2 van bien, de 3 a 6 se alargan y desde 7 hay que mirarla; en singular solo uno; lo de después de ahora, cero', () => {
  const dias = ['2026-10-29 10:00', '2026-10-28 00:00', '2026-10-27 11:00', '2026-10-26 11:00', '2026-10-23 11:00', '2026-10-22 11:00', '2026-10-30 09:00'];
  assert.deepEqual(dias.map((modified) => quietud({ modified }, AHORA)), [
    { nivel: 'ok', texto: '0 días' }, { nivel: 'ok', texto: '1 día' }, { nivel: 'ok', texto: '2 días' }, { nivel: 'slow', texto: '3 días' },
    { nivel: 'slow', texto: '6 días' }, { nivel: 'late', texto: '7 días' }, { nivel: 'ok', texto: '0 días' },
  ]);
});

test('la fecha de Remedy se lee con su «T»: con dos espacios ya no es una fecha y no cuenta días', () => {
  assert.deepEqual(quietud({ modified: '2026-10-20  11:00' }, AHORA), { nivel: 'ok', texto: 'NaN días' });
});

test('solo cuenta el paso a Pendiente justo: uno a «Pending Approval» no lo es', () => {
  assert.equal(pendienteDesde({ changes: [['2026-09-05 10:00', 'Assigned', 'Pending Approval']], modified: '2026-09-20 09:00' }), '2026-09-20 09:00');
});

test('con el Jira de su escalado resuelto: diagnosticar y reabrir si es mía; si no, reasignar; nada que reclamar', () => {
  const resuelta = { ...PENDIENTE, jira: { key: 'ERA-1', state: 'resolved' } };
  assert.deepEqual([jiraResuelto(resuelta), jiraResuelto({ ...resuelta, jira: { state: 'open' } }), jiraResuelto({ ...resuelta, status: 'IN_PROGRESS' }), jiraResuelto(PENDIENTE)], [true, false, false, false]);
  assert.deepEqual(accionesDe(resuelta, true), ['diagnose', 'reopen', 'transfer']);
  assert.deepEqual(accionesDe(resuelta, false), ['reassign']);
  assert.deepEqual(accionesDe({ ...resuelta, jira: { state: 'open' } }, true), ['chase', 'transfer']);
});
