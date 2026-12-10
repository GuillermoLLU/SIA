import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escalationOf } from '../escalado.js';
import { PREVIOUS } from '../constantes-escalado.js';
import { issue,} from './ayudantes-calculo.js';
import { NONE, NOW } from './constantes-calculo.js';

test('THesc: de la apertura al primero de sus tickets; si solo los hay anteriores, ticket previo', () => {
  assert.equal(escalationOf(issue(), [{ created: 1300, resolved: -1, status: 'Open' }, { created: 1100, resolved: -1, status: 'Open' }], NOW).thesc, 100);
  assert.equal(escalationOf(issue(), [{ created: 900, resolved: -1, status: 'Open' }], NOW).thesc, PREVIOUS);
  assert.equal(escalationOf(issue({ escalated: false }), [], NOW).thesc, -1);
});

test('Tesc empieza en el más antiguo de sus tickets aunque sea Discarded, y Tcr en el de solución final (TC-07 de la #48)', () => {
  const e = escalationOf(issue({ open: false, resolved: 5000 }),
    [{ created: 1100, resolved: 1500, status: 'Discarded' }, { created: 2000, resolved: 4000, status: 'Closed' }], NOW);
  assert.deepEqual(e, { ...NONE, thesc: 100, tesc: 4000 - 1100, tcr: 1000, misrouted: true, discarded: true });
});

test('los tickets de otras incidencias que citan las notas no cuentan: solo los creados entre la apertura y el cierre', () => {

  const e = escalationOf(issue({ open: false, resolved: 1600 }),
    [{ created: 200, resolved: 400, status: 'Cerrada' }, { created: 500, resolved: 900, status: 'Cerrada' }, { created: 1150, resolved: 1500, status: 'Cerrada' }, { created: 1700, resolved: 1800, status: 'Cerrada' }], NOW);
  assert.deepEqual(e, { ...NONE, thesc: 150, tesc: 350, tcr: 100 });
});

test('ligada a un ticket previo: ni se mide ni es mal escalada', () => {

  assert.deepEqual(escalationOf(issue({ open: false, resolved: 1500 }), [{ created: 700, resolved: 3000, status: 'Cerrado' }], NOW), { ...NONE, thesc: PREVIOUS });
});

test('cerrada en Remedy antes que su Jira: Tesc hasta la resolución en Remedy (no hasta la del Jira), Tcr no', () => {
  assert.deepEqual(escalationOf(issue({ open: false, resolved: 1500 }), [{ created: 1100, resolved: 3000, status: 'Cerrado' }], NOW), { ...NONE, thesc: 100, tesc: 400, early: true });
});

test('cerrada con su Jira sin resolver: no es mal escalada, es cerrada con el Jira abierto; su Tesc, hasta la resolución en Remedy', () => {
  assert.deepEqual(escalationOf(issue({ open: false, resolved: 1500 }), [{ created: 1100, resolved: -1, status: 'En Cartera' }], NOW), { ...NONE, thesc: 100, tesc: 400, jiraOpen: true });
});

test('Tesc-r: de la solución final a ahora, solo si sigue abierta en Remedy', () => {
  assert.equal(escalationOf(issue(), [{ created: 1100, resolved: 4000, status: 'Resolved' }], NOW).tescr, NOW - 4000);
  assert.equal(escalationOf(issue({ open: false, resolved: 4500 }), [{ created: 1100, resolved: 4000, status: 'Resolved' }], NOW).tescr, -1);
});

test('una escalada cerrada sin ningún Jira suyo que valga es «sin Jira válido» (la mal escalada de TC-05 y TC-13 de la #48)', () => {
  assert.deepEqual(escalationOf(issue({ open: false, resolved: 5000 }), [], NOW), { ...NONE, bad: true });
  const descartados = escalationOf(issue({ open: false, resolved: 5000 }), [{ created: 1100, resolved: 1500, status: 'Descartado' }, { created: 1200, resolved: 1600, status: 'Cancelado' }], NOW);
  assert.deepEqual(descartados, { ...NONE, thesc: 100, bad: true, misrouted: true, discarded: true });

  assert.equal(escalationOf(issue(), [], NOW).bad, false);
});

test('sin escalar: solo THesc, aunque tenga Jira', () => {
  assert.deepEqual(escalationOf(issue({ escalated: false, open: false, resolved: 5000 }), [{ created: 1100, resolved: 4000, status: 'Closed' }], NOW), { ...NONE, thesc: 100 });
});

test('mal escalada: alguno de sus tickets se descartó o pasó de un equipo a otro, esté como esté la incidencia', () => {
  const t = (o) => ({ created: 1100, resolved: -1, status: 'Open', moves: 0, ...o });

  assert.deepEqual(escalationOf(issue(), [t({ moves: 2, hops: [['A', 'B'], ['B', 'C']] }), t({ moves: 1, hops: [['X', 'Y']] }), t()], NOW).routes, [['A', 'C'], ['X', 'Y']]);
  assert.equal(escalationOf(issue(), [t({ moves: 1 })], NOW).misrouted, true);
  assert.equal(escalationOf(issue(), [t({ status: 'Discarded' }), t({ created: 1200 })], NOW).misrouted, true);
  assert.equal(escalationOf(issue({ escalated: false }), [t({ moves: 2 })], NOW).misrouted, true);
  assert.equal(escalationOf(issue(), [t({})], NOW).misrouted, false);

  assert.equal(escalationOf(issue(), [t({ created: 500, moves: 3 }), t({})], NOW).misrouted, false);
});

test('Abierta y con un Jira suyo aún sin resolver: Tesc hasta ahora y sin Tesc-r, aunque otro suyo ya esté resuelto (el caso de SISUPAC-9207 abierto y SISUPAC-9215 cerrado)', () => {
  const tickets = [{ created: 1100, resolved: -1, status: 'Backlog' }, { created: 1200, resolved: 4000, status: 'Cerrada' }];
  const e = escalationOf(issue(), tickets, NOW);
  assert.equal(e.tescr, -1); assert.equal(e.tesc, NOW - 1100);
  assert.equal(e.thesc, 100);

  assert.equal(escalationOf(issue(), [{ created: 1100, resolved: -1, status: 'Discarded' }, { created: 1200, resolved: 4000, status: 'Cerrada' }], NOW).tescr, NOW - 4000);

  assert.equal(escalationOf(issue(), [{ created: 500, resolved: -1, status: 'Backlog' }, { created: 1200, resolved: 4000, status: 'Cerrada' }], NOW).tescr, NOW - 4000);

  assert.equal(escalationOf(issue({ open: false, resolved: 4500 }), tickets, NOW).tcr, 500);
});

test('Abierta y con todos sus Jira sin resolver: Tesc hasta ahora y sin Tesc-r; cerrada así, Tesc hasta el cierre y con el Jira abierto', () => {
  const open = [{ created: 1100, resolved: -1, status: 'Backlog' }];
  const e = escalationOf(issue(), open, NOW);
  assert.equal(e.tesc, NOW - 1100); assert.equal(e.tescr, -1); assert.equal(e.jiraOpen, false);
  const c = escalationOf(issue({ open: false, resolved: 5000 }), open, NOW);
  assert.equal(c.tesc, 5000 - 1100); assert.equal(c.jiraOpen, true);
});

test('con varios Jira resueltos, la solución final es el último en resolverse', () => {
  const e = escalationOf(issue({ open: false, resolved: 5000 }), [{ created: 1100, resolved: 3000, status: 'Closed' }, { created: 1200, resolved: 4000, status: 'Closed' }, { created: 1300, resolved: 2000, status: 'Closed' }], NOW);
  assert.deepEqual([e.tesc, e.tcr], [2900, 1000]);
});

test('cerrada sin fecha de resolución y con su Jira abierto: sin Tesc, con el Jira abierto', () => {
  const e = escalationOf(issue({ open: false, resolved: -1 }), [{ created: 1100, resolved: -1, status: 'Open' }], NOW);
  assert.deepEqual([e.tesc, e.jiraOpen], [-1, true]);
});

test('cerrada en Remedy a la vez que su Jira: Tcr cero, no antes', () => {
  const e = escalationOf(issue({ open: false, resolved: 3000 }), [{ created: 1100, resolved: 3000, status: 'Closed' }], NOW);
  assert.deepEqual([e.tcr, e.early], [0, false]);
});

test('cerrada en el minuto cero: los tickets de después no son suyos', () => {
  assert.equal(escalationOf(issue({ reported: 0, resolved: 0, open: false }), [{ created: 5, resolved: -1, status: 'Open' }], NOW).thesc, -1);
});

test('un ticket creado y resuelto en el minuto cero cuenta: Tesc cero y Tcr hasta la resolución en Remedy', () => {
  const e = escalationOf(issue({ reported: 0, resolved: 10, open: false }), [{ created: 0, resolved: 0, status: 'Closed' }], NOW);
  assert.deepEqual([e.thesc, e.tesc, e.tcr, e.jiraOpen], [0, 0, 10, false]);
});

test('abierta con su Jira resuelto en el minuto cero: Tesc cero y Tesc-r hasta ahora', () => {
  const e = escalationOf(issue({ reported: 0, open: true }), [{ created: 0, resolved: 0, status: 'Closed' }], NOW);
  assert.deepEqual([e.tesc, e.tescr], [0, NOW]);
});

test('un ticket creado a la hora de apertura o a la de resolución es suyo, no previo', () => {
  assert.equal(escalationOf(issue(), [{ created: 1000, resolved: -1, status: 'Open' }], NOW).thesc, 0);
  assert.equal(escalationOf(issue({ open: false, resolved: 2000 }), [{ created: 2000, resolved: -1, status: 'Open' }], NOW).thesc, 1000);
  assert.equal(escalationOf(issue({ open: false, resolved: 2000 }), [{ created: 1000, resolved: -1, status: 'Discarded' }], NOW).bad, true);
});
