import test from 'node:test';
import assert from 'node:assert/strict';
import { aborted, download, jiraChanged, refreshJira, stopped, upToDate } from '../store-helpers.js';
import { never, rowsOf, tick } from './ayudantes.js';
import { TICKET } from './constantes.js';

test('download: entrega cada fila en orden y, al acabar la fuente, da true', async () => {
  const seen = [];
  assert.equal(await download(rowsOf({ id: 1 }, { id: 2 }, { id: 3 }), new AbortController().signal, (r) => seen.push(r.id)), true);
  assert.deepEqual(seen, [1, 2, 3]);
});

test('download: una fuente sin filas da true sin entregar nada', async () => {
  const seen = [];
  assert.equal(await download(rowsOf(), new AbortController().signal, (r) => seen.push(r)), true);
  assert.deepEqual(seen, []);
});

test('download: cancelar mientras la fuente no responde da false al momento y cierra la fuente', async () => {
  const ctl = new AbortController(), closed = [];
  const running = download(never(closed), ctl.signal, () => assert.fail('no llega ninguna fila'));
  setTimeout(() => ctl.abort(), 5);
  assert.equal(await running, false);
  assert.deepEqual(closed, [true]);
});

test('download: cancelar entre dos filas no entrega las siguientes', async () => {
  const ctl = new AbortController(), seen = [];
  let more;
  const rows = { async *[Symbol.asyncIterator]() { yield 1; await new Promise((ok) => { more = ok; }); yield 2; } };
  const running = download(rows, ctl.signal, (r) => { seen.push(r); setTimeout(() => ctl.abort(), 1); });
  assert.equal(await running, false);
  more();
  assert.deepEqual(seen, [1]);
});

test('download: una fuente sin return o cuyo return falla se cancela igual, sin errores sueltos', async () => {
  const bare = { [Symbol.asyncIterator]() { return this; }, next: () => new Promise(() => {}) };
  const failing = { ...never(), return: () => Promise.reject(new Error('ya cerrada')) };
  for (const rows of [bare, failing]) {
    const ctl = new AbortController();
    const running = download(rows, ctl.signal, () => {});
    ctl.abort();
    assert.equal(await running, false);
  }
});

test('download: un fallo de la fuente llega tal cual', async () => {
  await assert.rejects(download(rowsOf({ id: 1 }, new Error('Snowflake: caído')), new AbortController().signal, () => {}), /Snowflake: caído/);
});

test('aborted: con la señal ya cancelada, se cumple al momento; si se cancela después, entonces; si no, nunca', async () => {
  const ya = new AbortController();
  ya.abort();
  assert.equal(await aborted(ya.signal), null);
  const luego = new AbortController();
  const espera = aborted(luego.signal);
  luego.abort();
  assert.equal(await espera, null);
  const nunca = await Promise.race([aborted(new AbortController().signal), tick().then(() => 'sigue')]);
  assert.equal(nunca, 'sigue');
});

test('upToDate: el informe guardado está al día si se calculó con la versión actual del repositorio', () => {
  assert.equal(upToDate({ meta: { version: 3 } }, 3), true);
  assert.equal(upToDate({ meta: { version: 2 } }, 3), false);
  assert.equal(upToDate({ meta: {} }, 0), false);
  for (const previous of [null, undefined]) assert.equal(upToDate(previous, 0), false);
});

test('jiraChanged: cambia si hay un ticket más o menos, o si cambia alguno de sus datos; la hora a la que se pidió no cuenta', () => {
  const antes = new Map([['A-1', { ...TICKET, fetched: 'ayer' }]]);
  assert.equal(jiraChanged(antes, new Map([['A-1', { ...TICKET, fetched: 'hoy' }]])), false);
  assert.equal(jiraChanged(new Map(), new Map()), false);
  assert.equal(jiraChanged(antes, new Map()), true);
  assert.equal(jiraChanged(antes, new Map([['A-2', TICKET]])), true);
  for (const campo of ['created', 'resolved', 'status', 'found', 'moves', 'team', 'hops']) {
    assert.equal(jiraChanged(antes, new Map([['A-1', { ...TICKET, [campo]: 'otro' }]])), true, campo);
  }
});

test('refreshJira: sin Jira, el informe de antes; con Jira, se recalcula solo si cambió algo', async () => {
  const previous = { meta: { version: 1, jira: { message: 'viejo' } } };
  const tickets = (status) => new Map([['A-1', { ...TICKET, status }]]);
  const repo = (despues) => { let n = 0; return { jiraTickets: () => (n++ ? despues : tickets('Open')) }; };
  const sync = async () => ({ message: 'nuevo' });
  assert.equal(await refreshJira({ repo: repo(tickets('Open')), jira: null, sync, previous, recompute: () => 'recalculado', keep: (c) => c }), previous);
  assert.deepEqual(await refreshJira({ repo: repo(tickets('Open')), jira: {}, sync, previous, recompute: () => 'recalculado', keep: (c) => c }), { meta: { version: 1, jira: { message: 'nuevo' } } });
  assert.equal(await refreshJira({ repo: repo(tickets('Closed')), jira: {}, sync, previous, recompute: () => 'recalculado', keep: (c) => c }), 'recalculado');
});

test('stopped: el error de cancelar al recalcular, 409 y marcado como cancelado, que dice que lo nuevo ya está guardado', () => {
  const e = stopped();
  assert.equal(e.status, 409);
  assert.equal(e.cancelled, true);
  assert.equal(e.message, 'Cancelado: lo nuevo ya está guardado y entrará en el informe en la siguiente actualización.');
});
