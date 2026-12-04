import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { markOf, applyEscalated, withEscalated, PENDING_REASON } from './escalated.js';
import { createResolveDrafts } from './drafts.js';

const issue = (o = {}) => ({ id: 'INC1', status: 'IN_PROGRESS', reason: '', vendorTicket: '', ...o });
const AT = '2026-12-04T10:00:00.000Z';

test('al escalar: Pendiente por Acc. de proveedor externo y el nº de ticket de proveedor externo; la Resuelta sigue Resuelta', () => {
  assert.deepEqual(markOf(issue({ changes: [['2026-12-04 09:00', 'Assigned', 'In Progress']] }), { mode: 'escalate', vendorTicket: ' ITD: SISUPAC-1234 ' }, AT),
    { at: AT, pending: true, reason: PENDING_REASON, vendor: 'ITD: SISUPAC-1234', from: 'In Progress' });
  assert.equal(markOf(issue({ status: 'ASSIGNED' }), { mode: 'escalate' }, AT).from, 'Assigned');   // sin historial, por su estado
  assert.equal(markOf(issue({ status: 'RESOLVED' }), { mode: 'escalate', vendorTicket: 'ITD: X-1' }, AT).pending, false);   // por la causa raíz
  assert.equal(markOf(issue({ status: 'RESOLVED' }), { mode: 'link', vendorTicket: 'ITD: X-1' }, AT).pending, true);
  assert.equal(PENDING_REASON, 'Acc. de proveedor externo');
});

test('la foto, con lo escalado desde SIA encima, hasta que llega una foto posterior al escalado', () => {
  const marks = new Map([['INC1', markOf(issue(), { mode: 'escalate', vendorTicket: 'ITD: SISUPAC-1234' }, AT)]]);
  const old = { taken: '2026-10-29T14:09:00.000Z', issues: [issue(), issue({ id: 'INC2' })] };
  const got = applyEscalated(old, marks);
  // a Pendiente, también en el historial (a la hora de Madrid, como Remedy) y como último cambio
  assert.deepEqual(got.issues[0], { ...issue(), status: 'PENDING', reason: PENDING_REASON, vendorTicket: 'ITD: SISUPAC-1234', escalatedInSia: AT,
    modified: '2026-12-04 11:00', changes: [['2026-12-04 11:00', 'In Progress', 'Pending']] });
  assert.equal(got.issues[1], old.issues[1], 'las demás, tal cual');
  // una foto cargada después del escalado ya trae lo de Remedy
  const fresh = { taken: '2026-12-05T08:00:00.000Z', issues: [issue({ status: 'PENDING', vendorTicket: 'ITD: SISUPAC-1234' })] };
  assert.equal(applyEscalated(fresh, marks).issues[0], fresh.issues[0]);
  // la Resuelta: solo el ticket
  const resolved = applyEscalated({ taken: old.taken, issues: [issue({ status: 'RESOLVED' })] }, new Map([['INC1', { at: AT, pending: false, reason: PENDING_REASON, vendor: 'ITD: X-1' }]]));
  assert.deepEqual([resolved.issues[0].status, resolved.issues[0].vendorTicket, resolved.issues[0].changes], ['RESOLVED', 'ITD: X-1', undefined]);
  assert.equal(applyEscalated(old, new Map()), old);
});

test('se guarda en la BBDD local y la fuente de la foto lo aplica; sin BBDD, la foto tal cual', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sia-escalated-')), 'b.sqlite');
  const drafts = createResolveDrafts({ DatabaseSync, file, fs });
  drafts.setEscalated('INC1', markOf(issue(), { mode: 'escalate', vendorTicket: 'ITS: MAE: INC000027778368' }, AT));
  // al volver a abrir, sigue
  const again = createResolveDrafts({ DatabaseSync, file, fs });
  assert.equal(again.escalated().get('INC1').vendor, 'ITS: MAE: INC000027778368');
  const source = { load: () => ({ taken: '2026-10-29T14:09:00.000Z', issues: [issue()] }), importCsv: () => 'csv' };
  const wrapped = withEscalated(source, again);
  assert.deepEqual([wrapped.load().issues[0].status, wrapped.load().issues[0].vendorTicket], ['PENDING', 'ITS: MAE: INC000027778368']);
  assert.equal(wrapped.importCsv(), 'csv', 'lo demás de la fuente, igual');
  assert.equal(withEscalated(source, null).load().issues[0].status, 'IN_PROGRESS');
  assert.equal(withEscalated(source, { escalated: () => { throw new Error('rota'); } }).load().issues[0].status, 'IN_PROGRESS');
});
