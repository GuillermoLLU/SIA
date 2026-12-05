import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearAceptarConexion } from '../aceptar-conexion.js';
import { tokenDe } from '../ayudantes.js';

for (const [url, token] of [['/?a=abc', 'abc'], ['/?b=1&a=x%20y', 'x y'], ['/?a=uno&a=dos', 'uno'], ['/?a=', ''], ['/', null], ['', null], ['/?A=abc', null], ['//x:99999/?a=abc', null]]) {
  test(`el token de «${url}» es ${JSON.stringify(token)}`, () => assert.equal(tokenDe(url), token));
}

for (const [caso, aqui, contexto, aceptada] of [['de este equipo y con sesión', true, async () => ({ user: {} }), true], ['de este equipo sin sesión', true, async () => null, false], ['de este equipo con una sesión que falla', true, async () => { throw new Error('caducada'); }, false], ['de otro equipo', false, async () => ({ user: {} }), false]]) {
  test(`una conexión ${caso} ${aceptada ? 'se acepta' : 'no se acepta'}`, async () => {
    assert.equal(await crearAceptarConexion({ auth: { context: contexto }, deEsteEquipo: () => aqui })({ url: '/?a=abc' }), aceptada);
  });
}

test('se mira de qué equipo viene esa petición', async () => {
  const vistas = [];
  const req = { url: '/?a=abc' };
  await crearAceptarConexion({ auth: { context: async () => null }, deEsteEquipo: (suya) => vistas.push(suya) })(req);
  assert.deepEqual([vistas.length, vistas[0] === req], [1, true]);
});

test('la sesión es la del token de la dirección', async () => {
  const tokens = [];
  await crearAceptarConexion({ auth: { context: async (token) => tokens.push(token) }, deEsteEquipo: () => true })({ url: '/?a=abc' });
  assert.deepEqual(tokens, ['abc']);
});

test('a otro equipo no se le mira la sesión', async () => {
  const tokens = [];
  await crearAceptarConexion({ auth: { context: async (token) => tokens.push(token) }, deEsteEquipo: () => false })({ url: '/?a=abc' });
  assert.deepEqual(tokens, []);
});
