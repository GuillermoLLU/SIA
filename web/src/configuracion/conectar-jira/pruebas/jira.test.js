import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clic, escribir, estado, montar, pieza } from './ayudantes.js';
import { CON_JIRA } from './constantes.js';

test('al abrir Configuración, lo guardado en sus campos y sin mensaje', async (t) => {
  const { abrir } = montar(t, [CON_JIRA]);
  pieza('estado-de-jira').textContent = 'viejo';
  await abrir();
  assert.deepEqual([pieza('url-de-jira').value, pieza('token-de-jira').value, estado('estado-de-jira')], ['https://jira.x.com', 'tok', ['', 'settings-status']]);
});

test('si no se puede leer, lo dice', async (t) => {
  const { abrir } = montar(t, [new Error('sin bridge')]);
  await abrir();
  assert.deepEqual(estado('estado-de-jira'), ['no se pudo leer: sin bridge', 'settings-status bad']);
});

test('guardar manda la URL y el token limpios, una sola vez aunque se haga doble clic, y lo dice', async (t) => {
  const { peticiones } = montar(t, [{}, {}]);
  escribir(pieza('url-de-jira'), ' https://jira.y.com/ ');
  escribir(pieza('token-de-jira'), ' abc ');
  await clic('guardar-jira');
  await clic('guardar-jira', 2);
  assert.deepEqual([peticiones, estado('estado-de-jira')], [[['PUT', { jira: { baseUrl: 'https://jira.y.com', token: 'abc' } }]], ['guardado ✓ — aplica a los chats que abras a partir de ahora', 'settings-status ok']]);
});

test('si no se puede guardar, lo dice', async (t) => {
  montar(t, [new Error('423')]);
  await clic('guardar-jira');
  assert.deepEqual(estado('estado-de-jira'), ['no se pudo guardar: 423', 'settings-status bad']);
});
