import test from 'node:test';
import assert from 'node:assert/strict';
import { LISTS, when, whenIso, whenLabel, newestFirst, snapshotInfo, age, stamp, duration, since, weekBars, stillDays, stillLevel, stillInfo, pendingSince, thirdOf, escalatedLabel, resolvedFirst, withJira, jiraDone, statusInfo, historyLines, categorizationGroups } from './format.js';

const NOW = new Date('2026-10-04T11:44:00');

test('listas de la mesa por estado', () => {
  const tab = (status) => LISTS.find((t) => t.test({ status }))?.key;
  assert.equal(tab('ASSIGNED'), 'doing');
  assert.equal(tab('IN_PROGRESS'), 'doing');
  assert.equal(tab('PENDING'), 'waiting');
  assert.equal(tab('RESOLVED'), 'resolved');
});

test('fechas y antigüedad', () => {
  assert.equal(stamp(NOW), '2026-10-04 11:44');
  assert.equal(when('2026-10-04 11:44'), '04/10 11:44');
  assert.equal(when(''), '—');
  assert.equal(age('2026-10-04 11:14', NOW), '30 min');
  assert.equal(age('2026-10-04 08:44', NOW), '3 h');
  assert.equal(age('2026-10-01 11:44', NOW), '3 d');
  assert.equal(duration(-5), '0 min');
});

test('seguimiento: lo que más tiempo lleva sin moverse, arriba', () => {
  const w = LISTS.find((l) => l.key === 'waiting');
  const list = [{ id: 'a', modified: '2026-10-03 10:00' }, { id: 'b', modified: '2026-09-20 10:00' }];
  assert.deepEqual(list.sort(w.sort).map((i) => i.id), ['b', 'a']);
});

test('since: el tiempo que toca a cada lista', () => {
  const i = { reported: '2026-10-04 11:14', modified: '2026-10-04 08:44', resolved: '2026-10-04 11:00' };
  assert.equal(since(i, 'doing', NOW), 'hace 30 min');
  assert.equal(since(i, 'resolved', NOW), '04/10 11:00');
});

test('weekBars: alturas sobre el máximo, nunca por debajo de 5', () => {
  const [a, b] = weekBars([{ week: 'w1', sga: 2, sisu: 0 }, { week: 'w2', sga: 6, sisu: 4 }]);
  assert.deepEqual([a.total, a.sgaPct, a.sisuPct], [2, 20, 0]);
  assert.deepEqual([b.total, b.sgaPct, b.sisuPct], [10, 60, 40]);
  assert.equal(weekBars([{ week: 'w', sga: 1, sisu: 0 }])[0].sgaPct, 20);
});

test('una fecha ISO de la base sale en hora local con el formato de la mesa', () => {
  assert.equal(whenIso('2026-10-29T10:12:42+00:00'), when(stamp(new Date('2026-10-29T10:12:42+00:00'))));
  assert.match(whenIso('2026-10-29T10:12:42+00:00'), /^29\/10 \d\d:12$/);
});

test('la foto de Remedy: al día si es de hoy; si no, avisa', () => {
  const now = new Date('2026-10-29T12:00:00');
  const date = when(stamp(new Date('2026-10-29T09:30:00')));
  assert.deepEqual(snapshotInfo('2026-10-29T09:30:00', now), { date, stale: false });
  assert.equal(snapshotInfo('2026-10-21T10:09:00', now).stale, true);
  assert.equal(snapshotInfo('2026-10-28T23:59:00', now).stale, true);
});

test('cuándo, frente a hoy: HOY con la hora; otro día, la fecha; otro año, con el año; también con fechas de Remedy', () => {
  const now = new Date('2026-10-29T12:00:00');
  assert.equal(whenLabel('2026-10-29T01:05:00', now), 'HOY 01:05');
  assert.equal(whenLabel('2026-10-28T23:30:00', now), '28/10 23:30');
  assert.equal(whenLabel('2026-10-06T10:05:00', now), '06/10 10:05');
  assert.equal(whenLabel('2025-12-31T10:05:00', now), '31/12/2025 10:05');
  assert.equal(whenLabel('2026-10-29 09:10', now), 'HOY 09:10');
  assert.equal(whenLabel('', now), '—');
  assert.equal(whenLabel('no es fecha', now), '—');
  const l = [1, 2, 3];
  assert.deepEqual(newestFirst(l), [3, 2, 1]);
  assert.deepEqual(l, [1, 2, 3]);
});

test('stillDays y stillLevel: los días sin moverse de una pendiente, y si hay que mirarla', () => {
  const at = (d) => ({ modified: d });
  assert.equal(stillDays(at('2026-10-04 09:00'), NOW), 0);
  assert.equal(stillDays(at('2026-10-01 11:00'), NOW), 3);
  assert.equal(stillDays(at('2026-09-20 11:00'), NOW), 14);
  assert.deepEqual([0, 2, 3, 6, 7, 30].map(stillLevel), ['ok', 'ok', 'slow', 'slow', 'late', 'late']);
});

test('pendingSince: el último paso a Pendiente del historial; sin él, su último cambio', () => {
  const changes = [['2026-10-06 14:40', '', 'Assigned'], ['2026-10-06 20:55', 'Assigned', 'Pending'], ['2026-10-07 08:53', 'Pending', 'Assigned'], ['2026-10-21 14:38', 'In Progress', 'Pending']];
  assert.equal(pendingSince({ changes, modified: '2026-10-21 14:40' }), '2026-10-21 14:38');
  assert.equal(pendingSince({ changes: [], modified: '2026-10-21 14:40' }), '2026-10-21 14:40');
});

test('thirdOf: a quién espera una pendiente, por el código de su motivo; si no lo dice, null', () => {
  assert.equal(thirdOf({ reason: 'THIRD_PARTY_VENDOR_ACTION_REQD' }), 'Proveedor');
  assert.equal(thirdOf({ reason: 'SUPPLIER_DELIVERY' }), 'Proveedor');
  assert.equal(thirdOf({ reason: 'CUSTOMER_FOLLOW_UP_REQUIRED' }), 'Cliente');
  assert.equal(thirdOf({ reason: 'LOCAL_SITE_ACTION_REQUIRED' }), 'Centro');
  assert.equal(thirdOf({ reason: 'ESCALATED_ACCORDING_TO_PROCEDURE' }), null);
  assert.equal(thirdOf({ reason: '' }), null);
});

test('escalatedLabel: a quién está escalada; si no se sabe, su motivo; sin motivo, solo «Escalada»', () => {
  assert.equal(escalatedLabel({ reason: 'THIRD_PARTY_VENDOR_ACTION_REQD' }), 'Escalada a Proveedor');
  assert.equal(escalatedLabel({ reason: 'PURCHASE_ORDER_APPROVAL' }), 'Escalada · Aprobación de pedido');
  assert.equal(escalatedLabel({ reason: 'ESCALATED_ACCORDING_TO_PROCEDURE' }), 'Escalada', 'sin repetir «Escalada · Escalada»');
  assert.equal(escalatedLabel({ reason: '' }), 'Escalada');
});

test('stillInfo: los días sin moverse, con su nivel y en singular o plural', () => {
  const now = new Date('2026-10-29T12:00:00');
  assert.deepEqual(stillInfo({ modified: '2026-10-28 11:00' }, now), { days: 1, level: 'ok', label: '1 día' });
  assert.deepEqual(stillInfo({ modified: '2026-10-26 12:00' }, now), { days: 3, level: 'slow', label: '3 días' });
  assert.deepEqual(stillInfo({ modified: '2026-10-22 09:00' }, now), { days: 7, level: 'late', label: '7 días' });
});

test('Seguimiento: las que tienen el Jira resuelto, las primeras (hay que cerrarlas); el resto, en su orden', () => {
  const list = [{ id: 'a' }, { id: 'b', jira: { state: 'open' } }, { id: 'c', jira: { state: 'resolved' } }, { id: 'd', jira: { state: 'discarded' } }];
  assert.deepEqual(resolvedFirst(list).map((i) => i.id), ['c', 'a', 'b', 'd']);
  assert.equal(jiraDone({ jira: { state: 'resolved' } }), true);
  assert.equal(jiraDone({}), false);
});

test('Seguimiento: mis pendientes con el Jira que les toca', () => {
  const got = withJira([{ id: 'INC1' }, { id: 'INC2' }], [{ id: 'INC2', jira: { key: 'SISUPAC-1', state: 'open' } }]);
  assert.deepEqual(got, [{ id: 'INC1' }, { id: 'INC2', jira: { key: 'SISUPAC-1', state: 'open' } }]);
});

test('el estado en los datos de la issue: cómo se dice, desde su último cambio y, pendiente, a quién espera', () => {
  const changes = [['2026-10-01 10:00', '', 'Assigned'], ['2026-10-02 09:30', 'Assigned', 'In Progress']];
  assert.deepEqual(statusInfo({ status: 'IN_PROGRESS', changes, reported: '2026-10-01 10:00' }), { label: 'En curso', since: '2026-10-02 09:30', waitsFor: '' });
  assert.deepEqual(statusInfo({ status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', changes, reported: '2026-10-01 10:00' }).waitsFor, 'Proveedor');
  assert.deepEqual(statusInfo({ status: 'ASSIGNED', changes: [], reported: '2026-10-01 10:00' }), { label: 'Asignada', since: '2026-10-01 10:00', waitsFor: '' });
  assert.equal(statusInfo({ status: 'Algo nuevo', reported: '2026-10-01 10:00' }).label, 'Algo nuevo');
});

test('historyLines: de la cola a una persona y luego a En curso; sin saber de quién, solo el estado', () => {
  const history = [
    { at: '2026-12-05 10:00', from: { status: 'Assigned', who: '' }, to: { status: 'Assigned', who: 'Ana López' } },
    { at: '2026-12-05 10:30', from: { status: 'Assigned', who: 'Ana López' }, to: { status: 'In Progress', who: 'Ana López' } },
  ];
  assert.deepEqual(historyLines({ history }), [
    { at: '2026-12-05 10:00', text: 'Asignada (cola) → Asignada (Ana López)' },
    { at: '2026-12-05 10:30', text: 'Asignada (Ana López) → En curso (Ana López)' },
  ]);
  assert.deepEqual(historyLines({ history: [{ at: 't', from: { status: 'Assigned', who: null }, to: { status: 'Pending', who: null } }] }), [{ at: 't', text: 'Asignada → Pendiente' }]);
});

test('historyLines: sin history (una foto de antes), los cambios de estado', () => {
  assert.deepEqual(historyLines({ changes: [['t1', '', 'Assigned'], ['t2', 'Assigned', 'In Progress']] }), [{ at: 't1', text: 'Asignada' }, { at: 't2', text: 'Asignada → En curso' }]);
  assert.deepEqual(historyLines({ history: [], changes: [] }), []);
});

test('categorizationGroups: producto en tres niveles y su nombre, y la operacional; sin categorization, los niveles de category', () => {
  const full = categorizationGroups({ categorization: { product: ['AYS CENTRO', 'SGA', ''], productName: 'EWMS', operational: 'BUG DEL SISTEMA' } });
  assert.deepEqual(full, [
    { group: 'Categorización de producto', rows: [['Nivel 1', 'AYS CENTRO'], ['Nivel 2', 'SGA'], ['Nivel 3', ''], ['Nombre de producto', 'EWMS']] },
    { group: 'Categorización operacional', rows: [['Categoría', 'BUG DEL SISTEMA']] },
  ]);
  assert.deepEqual(categorizationGroups({ category: 'AYS CENTRO › SGA' })[0].rows.slice(0, 2), [['Nivel 1', 'AYS CENTRO'], ['Nivel 2', 'SGA']]);
});

test('historyLines: el paso a Pendiente dice a quién espera (proveedor externo o cliente), no la persona', () => {
  const history = [
    { at: '2026-12-07 18:00', from: { status: 'In Progress', who: 'Javi', reason: '' }, to: { status: 'Pending', who: 'Javi', reason: 'Third Party Vendor Action Reqd' } },
    { at: '2026-12-08 09:00', from: { status: 'Pending', who: 'Javi', reason: 'Third Party Vendor Action Reqd' }, to: { status: 'In Progress', who: 'Javi', reason: '' } },
    { at: '2026-12-09 10:00', from: { status: 'In Progress', who: 'Javi', reason: '' }, to: { status: 'Pending', who: 'Javi', reason: 'Client Action Required' } },
    { at: '2026-12-09 11:00', from: { status: 'In Progress', who: 'Javi' }, to: { status: 'Pending', who: 'Javi' } },
  ];
  assert.deepEqual(historyLines({ history }).map((l) => l.text), [
    'En curso (Javi) → Pendiente (proveedor externo)',
    'Pendiente (proveedor externo) → En curso (Javi)',
    'En curso (Javi) → Pendiente (cliente)',
    'En curso (Javi) → Pendiente (Javi)',
  ]);
});

test('historyLines: sin el motivo en el historial, el último paso a Pendiente usa el suyo de ahora', () => {
  const history = [{ at: '2026-11-20 10:00', from: { status: 'In Progress', who: 'Javi' }, to: { status: 'Pending', who: 'Javi' } }];
  assert.deepEqual(historyLines({ status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', history }).map((l) => l.text), ['En curso (Javi) → Pendiente (proveedor externo)']);
  assert.deepEqual(historyLines({ status: 'PENDING', reason: 'CLIENT_ACTION_REQUIRED', history }).map((l) => l.text), ['En curso (Javi) → Pendiente (cliente)']);
  assert.deepEqual(historyLines({ status: 'IN_PROGRESS', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', history }).map((l) => l.text), ['En curso (Javi) → Pendiente (Javi)'], 'ya no sigue Pendiente: no se sabe');
});

test('historyLines: un traspaso entre SGA y SISU, con el origen («En curso (SGA) → Asignada (SISU)»)', () => {
  const history = [{ at: '2026-12-08 10:00', from: { status: 'In Progress', who: 'Javi', team: 'SGA' }, to: { status: 'Assigned', who: '', team: 'SISU' } }];
  assert.deepEqual(historyLines({ history }).map((l) => l.text), ['En curso (SGA) → Asignada (SISU)']);
});
