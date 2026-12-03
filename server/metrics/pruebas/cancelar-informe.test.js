import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createMetricsStore } from '../store.js';
import { copyName } from '../publish.js';
import { fakeSource, fase, fila, scratch } from './ayudantes.js';
import { INC_JIRA } from './constantes.js';

test('cancelar al recalcular: lo nuevo queda guardado y no se escribe un informe a medias', async (t) => {
  const { dir, repo } = scratch(t);
  const store = createMetricsStore(dir, { repo: { ...repo, reportCount: (g) => { store.cancel(); return repo.reportCount(g); } }, source: fakeSource([fila(INC_JIRA)]), fs });
  await assert.rejects(store.update(), (e) => e.status === 409 && e.cancelled === true && /ya está guardado/.test(e.message));
  assert.equal(repo.count(), 1);
  assert.equal(fs.existsSync(path.join(dir, copyName())), false);
  assert.equal(store.task(), null);
});

test('cancelar en la fase de Jira: el informe sale con los tickets que ya había y lo dice', async (t) => {
  const { dir, repo } = scratch(t);
  const jira = { tickets: () => new Promise(() => {}) };
  const store = createMetricsStore(dir, { repo, source: fakeSource([fila(INC_JIRA)]), jira, fs });
  const corriendo = store.update();
  await fase(store, 'jira');
  assert.deepEqual(store.cancel(), { cancelled: true });
  const { meta, counts } = await corriendo;
  assert.equal(counts.inserted, 1);
  assert.equal(meta.jira.message, 'Cancelado: el informe usa los tickets de Jira que ya había.');
  assert.equal(repo.jiraTickets().size, 0);
  assert.equal(fs.existsSync(path.join(dir, copyName())), true);
});

test('sin tickets que pedir, no se pregunta a Jira y el informe sale sin aviso', async (t) => {
  const { dir, repo } = scratch(t);
  const pedidos = [];
  const jira = { tickets: (keys) => { pedidos.push(keys); return Promise.resolve({ found: [], missing: [] }); } };
  const store = createMetricsStore(dir, { repo, source: fakeSource([fila({ ...INC_JIRA, VENDORTICKETNUMBER: '' })]), jira, fs });
  const { meta } = await store.update();
  assert.deepEqual(pedidos, []);
  assert.equal(meta.jira.message, '');
});
