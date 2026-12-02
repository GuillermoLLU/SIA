import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { rangeOf, FIRST_LOAD } from '../query.js';
import { createMetricsStore } from '../store.js';
import { fakeSource, fila, scratch } from './ayudantes.js';
import { DESDE, INC_A, INC_B, PRIMERA_APERTURA, ULTIMA_MODIFICACION } from './constantes.js';

test('rangeOf: el límite guardado manda si es anterior a la apertura más antigua', () => {
  assert.deepEqual(rangeOf({ first: PRIMERA_APERTURA, last: ULTIMA_MODIFICACION, floor: '2025-01-01 00:00:00.000' }), { floor: '2025-01-01 00:00:00.000', since: DESDE });
  assert.deepEqual(rangeOf({ first: PRIMERA_APERTURA, last: ULTIMA_MODIFICACION, floor: '1970-01-01 00:00:00.000' }), { floor: '1970-01-01 00:00:00.000', since: DESDE });
});

test('rangeOf: un límite guardado posterior, igual, ausente o que no es una fecha no cuenta', () => {
  for (const floor of ['2025-04-01 00:00:00.000', '9999-12-31 23:59:59.999', PRIMERA_APERTURA, undefined, null, '', 'basura']) {
    assert.deepEqual(rangeOf({ first: PRIMERA_APERTURA, last: ULTIMA_MODIFICACION, floor }), { floor: PRIMERA_APERTURA, since: DESDE }, String(floor));
  }
});

test('rangeOf: con la base vacía, la primera carga aunque haya un límite guardado', () => {
  assert.deepEqual(rangeOf({ first: null, last: null, floor: '2025-01-01 00:00:00.000' }), { floor: FIRST_LOAD, since: null });
});

test('rangeOf: si falta la apertura o la última modificación, o no es una fecha, la primera carga', () => {
  for (const [first, last] of [[null, ULTIMA_MODIFICACION], [undefined, ULTIMA_MODIFICACION], ['', ULTIMA_MODIFICACION], ['basura', ULTIMA_MODIFICACION],
    [PRIMERA_APERTURA, null], [PRIMERA_APERTURA, undefined], [PRIMERA_APERTURA, ''], [PRIMERA_APERTURA, 'basura']]) {
    assert.deepEqual(rangeOf({ first, last, floor: '2025-01-01 00:00:00.000' }), { floor: FIRST_LOAD, since: null }, `${first} · ${last}`);
  }
});

test('el límite se guarda dentro de la transacción: entra con ella, se cambia y se deshace con ella', (t) => {
  const { repo } = scratch(t);
  assert.equal(repo.savedFloor(), null);
  const first = repo.begin();
  first.add(fila(INC_B));
  first.floor(FIRST_LOAD);
  first.commit();
  assert.equal(repo.savedFloor(), FIRST_LOAD);
  assert.deepEqual(repo.extremes(), { first: PRIMERA_APERTURA, last: ULTIMA_MODIFICACION });
  const undone = repo.begin();
  undone.floor('2025-02-01 00:00:00.000');
  undone.rollback();
  assert.equal(repo.savedFloor(), FIRST_LOAD);
  const next = repo.begin();
  next.floor('2025-02-01 00:00:00.000');
  next.commit();
  assert.equal(repo.savedFloor(), '2025-02-01 00:00:00.000');
});

test('si la incidencia más antigua sale del grupo, el límite no avanza: se sigue pidiendo desde la primera carga', async (t) => {
  const { dir, repo } = scratch(t);
  const source = fakeSource([fila(INC_A), fila(INC_B)], [fila({ ...INC_A, ASSIGNEDGROUP: 'OTRO GRUPO', LASTMODIFIEDDATE: '2025-07-01 10:00:00.000' })], []);
  const store = createMetricsStore(dir, { repo, source, fs });
  await store.update();
  await store.update();
  assert.equal(repo.count(), 1, 'A ya no está guardada');
  await store.update();
  assert.deepEqual(source.asked.map((b) => b[0]), [FIRST_LOAD, FIRST_LOAD, FIRST_LOAD]);
});

test('la primera carga de un periodo deja su inicio como límite, aunque salga del grupo lo más antiguo', async (t) => {
  const { dir, repo } = scratch(t);
  const source = fakeSource([fila(INC_A), fila(INC_B)], [fila({ ...INC_A, ASSIGNEDGROUP: 'OTRO GRUPO', LASTMODIFIEDDATE: '2025-07-01 10:00:00.000' })], []);
  const store = createMetricsStore(dir, { repo, source, fs });
  await store.update({ from: '2025-01-02', to: '2025-12-31' });
  await store.update();
  await store.update();
  assert.deepEqual(source.asked.map((b) => b[0]), ['2025-01-02 00:00:00.000', '2025-01-02 00:00:00.000', '2025-01-02 00:00:00.000']);
});
