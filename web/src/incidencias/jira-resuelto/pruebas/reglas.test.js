import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDe } from '../ayudantes-reglas.js';

test('el aviso: el del bridge; si no, lo hecho al diagnosticar (y si vuelve a En curso) o al reabrir (en Jira, con el Sandbox)', () => {
  assert.equal(avisoDe('diagnose', { warning: 'Remedy no responde.' }), 'Remedy no responde.');
  assert.equal(avisoDe('diagnose', { started: true }), 'Diagnóstico anotado; vuelve a En curso.');
  assert.equal(avisoDe('diagnose', { started: false }), 'Diagnóstico anotado.');
  assert.equal(avisoDe('reopen', { jira: 'reopened', key: 'ERA-1', status: 'Abierto' }), 'ERA-1 reabierto (pasa a Abierto) y anotado en Remedy.');
  assert.equal(avisoDe('reopen', { jira: 'skipped', key: 'ERA-1' }), 'Anotado en Remedy; en Jira se reabre solo con el Sandbox.');
});
