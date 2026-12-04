import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createModel } from '../model.js';
import { data } from '../fixture.js';
import { phasesOf, phasesNowOf } from '../phases.js';
import { THIRD_PARTY, JIRA_OPEN } from '../model.js';
import { BAD_ESCALATION, CLOSED_BEFORE_JIRA } from '../flags.js';

const NONE = { previous: 0, bad: 0, jiraOpen: 0, early: 0, none: 0 };
const outOf = (phases, i, flags, the = -1) => {
  const d = data();
  d.cols.fl[i] |= THIRD_PARTY | flags;
  d.cols.the[i] = the;
  const m = createModel(d); m.refilter();
  return phases(m)([i]).esc.out;
};

test('una escalada resuelta sin sus tres tiempos de Jira: fuera de la barra, por su motivo', () => {
  assert.deepEqual(outOf(phasesOf, 1, 0), { ...NONE, none: 1 });
  assert.deepEqual(outOf(phasesOf, 1, BAD_ESCALATION), { ...NONE, bad: 1 });
  assert.deepEqual(outOf(phasesOf, 1, JIRA_OPEN), { ...NONE, jiraOpen: 1 });
  assert.deepEqual(outOf(phasesOf, 1, CLOSED_BEFORE_JIRA), { ...NONE, early: 1 });
  assert.deepEqual(outOf(phasesOf, 1, BAD_ESCALATION | CLOSED_BEFORE_JIRA), { ...NONE, bad: 1 });
  assert.deepEqual(outOf(phasesOf, 1, BAD_ESCALATION, -2), { ...NONE, previous: 1 });
});

test('una escalada abierta sin THesc: fuera de la barra, por su motivo', () => {
  assert.deepEqual(outOf(phasesNowOf, 2, 0), { ...NONE, none: 1 });
  assert.deepEqual(outOf(phasesNowOf, 2, BAD_ESCALATION), { ...NONE, bad: 1 });
  assert.deepEqual(outOf(phasesNowOf, 2, CLOSED_BEFORE_JIRA), { ...NONE, none: 1 });
  assert.deepEqual(outOf(phasesNowOf, 2, BAD_ESCALATION, -2), { ...NONE, previous: 1 });
});
