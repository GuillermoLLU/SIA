import test from 'node:test';
import assert from 'node:assert/strict';
import { aborted, download } from '../store-helpers.js';
import { never, rowsOf, tick } from './ayudantes.js';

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
