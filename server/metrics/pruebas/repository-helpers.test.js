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

test('dated: con la función o la columna vacías o ausentes, o que no son texto, las escribe tal cual (solo se llama con nombres fijos del código)', () => {
  assert.equal(dated('', ''), "(SELECT () FROM incidents WHERE  GLOB '[0-9][0-9][0-9][0-9]-*')");
  assert.equal(dated(), "(SELECT undefined(undefined) FROM incidents WHERE undefined GLOB '[0-9][0-9][0-9][0-9]-*')");
  assert.equal(dated(1, 2), "(SELECT 1(2) FROM incidents WHERE 2 GLOB '[0-9][0-9][0-9][0-9]-*')");
});

test('q: un nombre ausente o que no es texto no se entrecomilla: TypeError', () => {
  for (const nombre of [undefined, null, 5, {}]) assert.throws(() => q(nombre), TypeError, String(nombre));
});
