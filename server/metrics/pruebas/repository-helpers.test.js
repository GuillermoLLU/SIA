import test from 'node:test';
import assert from 'node:assert/strict';
import { dated, q } from '../repository-helpers.js';

test('dated: el mínimo o el máximo de una columna, solo entre los valores que empiezan por una fecha', () => {
  assert.equal(dated('MIN', 'REPORTEDDATE'), "(SELECT MIN(REPORTEDDATE) FROM incidents WHERE REPORTEDDATE GLOB '[0-9][0-9][0-9][0-9]-*')");
  assert.equal(dated('MAX', 'LASTMODIFIEDDATE'), "(SELECT MAX(LASTMODIFIEDDATE) FROM incidents WHERE LASTMODIFIEDDATE GLOB '[0-9][0-9][0-9][0-9]-*')");
});

test('q: un nombre de columna entre comillas dobles, con las suyas dobladas', () => {
  assert.equal(q('REPORTEDDATE'), '"REPORTEDDATE"');
  assert.equal(q('A"B'), '"A""B"');
  assert.equal(q(''), '""');
});
