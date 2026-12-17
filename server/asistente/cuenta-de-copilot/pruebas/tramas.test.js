import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearLector, trama } from '../tramas.js';
import { leer } from './ayudantes.js';

test('una trama lleva su tamaño en bytes y el mensaje de JSON-RPC', () => {
  assert.equal(trama({ id: 1, method: 'ñ😀' }).toString(), 'Content-Length: 46\r\n\r\n{"jsonrpc":"2.0","id":1,"method":"ñ😀"}'.replace('46', String(Buffer.byteLength('{"jsonrpc":"2.0","id":1,"method":"ñ😀"}'))));
});

test('lee un mensaje', () => assert.deepEqual(leer([trama({ id: 1 })]), [{ jsonrpc: '2.0', id: 1 }]));

test('lee varios en un trozo', () => assert.deepEqual(leer([Buffer.concat([trama({ id: 1 }), trama({ id: 2 })])]).map(({ id }) => id), [1, 2]));

test('lee uno partido byte a byte, con tildes y emojis', () => {
  assert.deepEqual(leer([...trama({ method: 'ñ😀' })].map((byte) => Buffer.from([byte]))), [{ jsonrpc: '2.0', method: 'ñ😀' }]);
});

test('lee el siguiente aunque el trozo acabe a medias de él', () => {
  const dos = Buffer.concat([trama({ id: 1 }), trama({ id: 2 })]);
  assert.deepEqual(leer([dos.subarray(0, dos.length - 1), dos.subarray(dos.length - 1)]).map(({ id }) => id), [1, 2]);
});

for (const cabecera of ['content-length:2', 'Content-Length:   2', 'Content-Type: x\r\nContent-Length: 2']) {
  test(`admite la cabecera ${JSON.stringify(cabecera)}`, () => assert.deepEqual(leer([`${cabecera}\r\n\r\n{}`]), [{}]));
}

test('una cabecera rara se salta', () => assert.deepEqual(leer(['Otra: 2\r\n\r\n', trama({ id: 1 })]), [{ jsonrpc: '2.0', id: 1 }]));

for (const cabecera of ['ontent-Length: 2', 'ContentLength: 2', 'X-Content-Length: 2', 'Content-Length: dos', 'Content-Length: 2x']) {
  test(`la cabecera ${cabecera} no vale`, () => assert.deepEqual(leer([`${cabecera}\r\n\r\n{}`]), []));
}

test('sin cabecera se salta', () => assert.deepEqual(leer(['\r\n\r\n', trama({ id: 1 })]), [{ jsonrpc: '2.0', id: 1 }]));

test('un cuerpo roto se salta', () => assert.deepEqual(leer(['Content-Length: 1\r\n\r\n{', trama({ id: 1 })]), [{ jsonrpc: '2.0', id: 1 }]));

test('un cuerpo vacío se salta', () => assert.deepEqual(leer(['Content-Length: 0\r\n\r\n', trama({ id: 1 })]), [{ jsonrpc: '2.0', id: 1 }]));

for (const trozo of ['', 'Content-Length: 5', 'Content-Length: 5\r\n\r\n{}']) {
  test(`con ${JSON.stringify(trozo)} aún no hay mensaje`, () => assert.deepEqual(leer([trozo]), []));
}

test('lo que llega después de cada mensaje se lee igual', () => {
  const llegados = [];
  const lector = crearLector((mensaje) => llegados.push(mensaje.id));
  lector(trama({ id: 1 }));
  lector(trama({ id: 2 }));
  assert.deepEqual(llegados, [1, 2]);
});
