import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createFiles, DEFAULT_USERS } from './files.js';

const tmp = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sia-remedy-')), 'remedy-falso');

test('sin datos guardados, null; guarda y relee los datos', () => {
  const files = createFiles(tmp());
  assert.equal(files.readData(), null);
  files.writeData({ seq: 1, incidents: [{ 'Incident Number': 'INC1' }], worklogs: [], audit: [] });
  assert.deepEqual(files.readData().incidents, [{ 'Incident Number': 'INC1' }]);
  assert.deepEqual(fs.readdirSync(files.dir), ['datos.json']);
});

test('sin usuarios.json, lo crea con una persona de cada permiso; si existe, lo lee y lo comprueba', () => {
  const dir = tmp();
  assert.deepEqual(createFiles(dir).readUsers(), DEFAULT_USERS);
  fs.writeFileSync(path.join(dir, 'usuarios.json'), JSON.stringify({ ana: { password: 'x', access: 'read' } }));
  assert.deepEqual(createFiles(dir).readUsers(), { ana: { password: 'x', access: 'read' } });
  fs.writeFileSync(path.join(dir, 'usuarios.json'), JSON.stringify({ ana: { password: 'x', access: 'todo' } }));
  assert.throws(() => createFiles(dir).readUsers(), /«ana»/);
});

test('lee el CSV fila a fila', async () => {
  const dir = tmp();
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'consulta.csv');
  fs.writeFileSync(file, 'INCIDENTNUMBER,SUMMARY\nINC1,"No, imprime"\nINC2,otro\n');
  const rows = [];
  await createFiles(dir).readCsv(file, (r) => rows.push(r));
  assert.deepEqual(rows, [{ INCIDENTNUMBER: 'INC1', SUMMARY: 'No, imprime' }, { INCIDENTNUMBER: 'INC2', SUMMARY: 'otro' }]);
});

test('el original: null si no hay; se guarda y se relee aparte de los datos', () => {
  const files = createFiles(tmp());
  assert.equal(files.readOriginal(), null);
  files.writeOriginal({ seq: 1, incidents: [], worklogs: [], audit: [] });
  files.writeData({ seq: 2, incidents: [], worklogs: [], audit: [] });
  assert.deepEqual([files.readOriginal().seq, files.readData().seq], [1, 2]);
});
