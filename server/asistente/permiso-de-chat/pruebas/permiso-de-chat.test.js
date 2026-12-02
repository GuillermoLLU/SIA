import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tieneLaVista, tokenDe } from '../ayudantes.js';
import { crearPermisoDeChat } from '../permiso-de-chat.js';

for (const [url, token] of [['/?a=abc', 'abc'], ['/?a=', ''], ['/', null], ['', null]]) {
  test(`el token de «${url}» es ${JSON.stringify(token)}`, () => assert.equal(tokenDe(url), token));
}

for (const [contexto, tiene] of [[{ user: { views: ['chat'] } }, true], [{ user: { views: ['links', 'chat'] } }, true], [{ user: { views: ['issues'] } }, false], [{ user: { views: [] } }, false], [{ user: { views: 'chat' } }, false], [{ user: {} }, false], [{ user: null }, false], [{}, false], [null, false], [undefined, false]]) {
  test(`con ${JSON.stringify(contexto)} ${tiene ? 'tiene' : 'no tiene'} la vista`, () => assert.equal(tieneLaVista(contexto, 'chat'), tiene));
}

test('el permiso es de quien tiene la sesión del token', async () => {
  const permiso = crearPermisoDeChat({ context: async (token) => (token === 'abc' ? { user: { views: ['issues'] } } : null) });
  assert.deepEqual(await Promise.all([permiso({ url: '/?a=abc' }, 'issues'), permiso({ url: '/?a=abc' }, 'chat'), permiso({ url: '/?a=otro' }, 'issues')]), [true, false, false]);
});

test('si la sesión falla, no hay permiso', async () => {
  assert.equal(await crearPermisoDeChat({ context: async () => { throw new Error('caducada'); } })({ url: '/?a=abc' }, 'chat'), false);
});
