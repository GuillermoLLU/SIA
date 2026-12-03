import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createMetricsStore } from '../store.js';
import { fakeSource, fila, jiraFalso, reloj, scratch } from './ayudantes.js';
import { INC_JIRA } from './constantes.js';

test('una segunda actualización sin nada nuevo no recalcula: solo pregunta a Jira por lo pendiente', async (t) => {
  const { dir, repo } = scratch(t);
  const jira = jiraFalso({ status: 'Open' });
  const store = createMetricsStore(dir, { repo, source: fakeSource([fila(INC_JIRA)], [fila(INC_JIRA)]), jira, fs, now: reloj() });
  const primera = await store.update();
  const segunda = await store.update();
  assert.deepEqual(segunda.counts, { inserted: 0, updated: 0, unchanged: 1, kept: 0 });
  assert.equal(segunda.meta.generated, primera.meta.generated);
  assert.deepEqual(jira.pedidos, [['SGAEWMSAP-7037'], ['SGAEWMSAP-7037']]);
});

test('si Jira trae un cambio, se recalcula aunque Remedy no traiga nada', async (t) => {
  const { dir, repo } = scratch(t);
  const estado = { status: 'Open' };
  const store = createMetricsStore(dir, { repo, source: fakeSource([fila(INC_JIRA)], [fila(INC_JIRA)]), jira: jiraFalso(estado), fs, now: reloj() });
  const primera = await store.update();
  estado.status = 'Closed';
  const segunda = await store.update();
  assert.notEqual(segunda.meta.generated, primera.meta.generated);
});

test('tras cancelar un recálculo, la siguiente actualización recalcula aunque no traiga nada nuevo', async (t) => {
  const { dir, repo } = scratch(t);
  const cambiada = fila({ ...INC_JIRA, STATUS: 'CLOSED', LASTMODIFIEDDATE: '2026-11-04 12:00:00.000' });
  let cortar = false;
  const store = createMetricsStore(dir, { repo: { ...repo, reportCount: (g) => { if (cortar) store.cancel(); return repo.reportCount(g); } }, source: fakeSource([fila(INC_JIRA)], [cambiada], [cambiada]), fs, now: reloj() });
  const primera = await store.update();
  cortar = true;
  await assert.rejects(store.update(), /ya está guardado/);
  cortar = false;
  const tercera = await store.update();
  assert.deepEqual(tercera.counts, { inserted: 0, updated: 0, unchanged: 1, kept: 0 });
  assert.notEqual(tercera.meta.generated, primera.meta.generated);
  assert.equal(tercera.meta.version, 2);
});

test('la versión del repositorio sube solo cuando entra o sale algo', (t) => {
  const { repo } = scratch(t);
  assert.equal(repo.version(), 0);
  const entra = repo.begin();
  entra.add(fila(INC_JIRA));
  entra.commit();
  assert.equal(repo.version(), 1);
  const nada = repo.begin();
  nada.add(fila(INC_JIRA));
  nada.commit();
  assert.equal(repo.version(), 1);
  const sale = repo.begin();
  sale.remove(INC_JIRA.INCIDENTNUMBER);
  sale.commit();
  assert.equal(repo.version(), 2);
});
