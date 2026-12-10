import test from 'node:test';
import assert from 'node:assert/strict';
import { jiraKey, jiraKeys } from './jira.js';

test('la clave de Jira de un ticket de proveedor, la primera que haya', () => {
  assert.deepEqual(jiraKey('TEC: SGAEWMSAP-7037'), { project: 'SGAEWMSAP', key: 'SGAEWMSAP-7037' });
  assert.deepEqual(jiraKey('SISUPAC-9211 y SISUPAC-9300'), { project: 'SISUPAC', key: 'SISUPAC-9211' });
  assert.equal(jiraKey('llamado al proveedor'), null);
  assert.equal(jiraKey(''), null);
  assert.equal(jiraKey(undefined), null);
});

test('todas las claves de Jira de un texto, sin repetir', () => {
  assert.deepEqual(jiraKeys('ITD: SISUPAC-9211; SISUARCH-1130 / SISUPAC-9211'), ['SISUPAC-9211', 'SISUARCH-1130']);
  assert.deepEqual(jiraKeys('via correo / INC000028012262 · UTF-8'), []);
  assert.deepEqual(jiraKeys(null), []);
});
