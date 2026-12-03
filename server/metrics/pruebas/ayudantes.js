import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createRepository } from '../repository.js';
import { GROUP, REQUIRED } from '../dataset.js';
import { Readable } from 'node:stream';
import { INC_LENTA } from './constantes.js';

export const fila = (datos) => ({ ...Object.fromEntries(REQUIRED.map((c) => [c, ''])), ASSIGNEDGROUP: GROUP, ...datos });

export const scratch = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-suelo-'));
  const repo = createRepository({ DatabaseSync, file: path.join(dir, 'incidencias.sqlite'), fs, now: () => new Date('2026-10-14T08:00:00Z') });
  t.after(() => { repo.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  return { dir, repo };
};

export const fakeSource = (...batches) => {
  const asked = [];
  return { asked, rows: async function* (sql, binds, { onTotal }) { asked.push(binds); const batch = batches.shift() ?? []; onTotal(batch.length); yield* batch; } };
};

export const gate = () => { let open; const shut = new Promise((ok) => { open = ok; }); return { shut, open }; };

export const tick = () => new Promise((ok) => setTimeout(ok, 5));

export const slowSource = (gates, released, signals) => {
  let call = 0;
  return {
    async *rows(sql, binds, { onConnect, onTotal, signal }) {
      signals.push(signal);
      const mine = gates[call++];
      try {
        await mine.shut;
        onConnect();
        onTotal(5);
        yield fila(INC_LENTA);
        await new Promise(() => {});
      } finally {
        released.push(gates.indexOf(mine));
      }
    },
  };
};

export const fakeRepo = (added) => ({
  extremes: () => ({ first: null, last: null }),
  savedFloor: () => null,
  begin: () => ({ add: (r) => added.push(r.INCIDENTNUMBER), remove() {}, floor() {}, commit: () => ({}), rollback() {}, removed: 0 }),
});

export const rowsOf = (...items) => ({ async *[Symbol.asyncIterator]() { for (const r of items) { if (r instanceof Error) throw r; yield r; } } });

export const never = (closed = []) => ({
  [Symbol.asyncIterator]() { return this; },
  next: () => new Promise(() => {}),
  return: async () => { closed.push(true); return { done: true }; },
});

export const sdkContado = (abiertas) => ({
  configure: () => {},
  createConnection: () => {
    abiertas.push(true);
    return {
      connectAsync: async () => {},
      execute: ({ complete }) => { complete(null, { getNumRows: () => 0 }); return { streamRows: () => Readable.from([]) }; },
      destroy: (hecho) => hecho(),
    };
  },
});

export const baseAntigua = (t, filas) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-rango-'));
  const file = path.join(dir, 'incidencias.sqlite');
  const db = new DatabaseSync(file);
  db.exec('CREATE TABLE incidents (INCIDENTNUMBER TEXT PRIMARY KEY, LASTUPDATE_BBDD TEXT, REPORTEDDATE TEXT, LASTMODIFIEDDATE TEXT)');
  const put = db.prepare('INSERT INTO incidents VALUES (?, NULL, ?, ?)');
  filas.forEach((f) => put.run(...f));
  db.close();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return file;
};

export const fase = async (store, nombre) => { while (store.progress()?.phase !== nombre) await tick(); };

export const reloj = () => { let s = 0; return () => new Date(Date.UTC(2026, 10, 1, 0, 0, s++)); };

export const jiraFalso = (estado) => {
  const pedidos = [];
  return { pedidos, tickets: async (keys) => { pedidos.push(keys); return { found: keys.map((key) => ({ key, created: '2026-11-03 09:00:00', resolved: '', status: estado.status, moves: 0, team: '', hops: [] })), missing: [] }; } };
};
