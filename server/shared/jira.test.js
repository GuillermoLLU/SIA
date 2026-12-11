import test from 'node:test';
import assert from 'node:assert/strict';
import { descartado, jiraKey, jiraKeys } from './jira.js';

test('descartado o cancelado, en inglés o en español, con o sin tildes ni espacios; lo demás, no', () => assert.deepEqual(
  ['Descartado', ' cancelled ', 'CANCELADA', 'Canceled', 'discarded', 'Descartadá', 'Resuelto', 'Cancelado parcial', '', null, undefined].map(descartado),
  [true, true, true, true, true, true, false, false, false, false, false],
));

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
