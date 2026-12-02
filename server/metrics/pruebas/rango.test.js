import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createRepository } from '../repository.js';
import { baseAntigua } from './ayudantes.js';
import { FILAS_ANTIGUAS, INDICES_RANGO } from './constantes.js';

test('una base de antes recibe al abrirse los índices del rango, y el rango no cuenta lo que no es una fecha', (t) => {
  const file = baseAntigua(t, FILAS_ANTIGUAS);
  const repo = createRepository({ DatabaseSync, file, fs });
  assert.deepEqual(repo.extremes(), { first: '2025-01-02 09:00:00.000', last: '2025-03-01 10:00:00.000' });
  repo.close();
  const db = new DatabaseSync(file, { readOnly: true });
  const indices = db.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'incidents'").all().map((r) => r.name);
  const plan = db.prepare("EXPLAIN QUERY PLAN SELECT MAX(LASTMODIFIEDDATE) FROM incidents WHERE LASTMODIFIEDDATE GLOB '[0-9][0-9][0-9][0-9]-*'").all().map((r) => r.detail).join(' ');
  db.close();
  for (const nombre of INDICES_RANGO) assert.ok(indices.includes(nombre), nombre);
  assert.match(plan, /COVERING INDEX incidents_LASTMODIFIEDDATE/);
});
