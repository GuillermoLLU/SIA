import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clic, enLaFila, escribirClave, estado, filas, montar, pieza } from './ayudantes.js';
import { CON_DOS } from './constantes.js';

test('al abrir, las claves guardadas, la activa marcada, el token tapado y el nombre tal cual; sin ninguna, el aviso', async (t) => {
  const { abrir } = montar(t, [CON_DOS, {}]);
  escribirClave('a medias', 'x');
  await abrir();
  const dos = [filas(), pieza('nombre-de-la-clave').value, pieza('token-de-github').value, !!pieza('claves-de-github').querySelector('b')];
  await abrir();
  assert.deepEqual([dos, filas()], [[[['active', 'Trabajoghp_abc…mnop×'], ['', '<b>Casa</b>••••×']], '', '', false], [['token-empty', 'Sin claves guardadas.']]]);
});

test('si no se pueden leer, lo dice', async (t) => {
  const { abrir } = montar(t, [new Error('sin bridge')]);
  await abrir();
  assert.deepEqual(estado(), ['no se pudo leer: sin bridge', 'settings-status bad']);
});

test('añadir una clave la guarda una sola vez aunque se haga doble clic, vacía los campos y lo dice; sin token, lo pide', async (t) => {
  const { peticiones } = montar(t, [{}]);
  escribirClave('Trabajo', 'ghp_1234567890123');
  await clic('anadir-clave');
  await clic('anadir-clave', 2);
  const bien = [filas(), estado(), pieza('token-de-github').value];
  await clic('anadir-clave');
  assert.deepEqual([peticiones.length, peticiones[0][1].github.keys.map((k) => [k.name, k.token]), bien, estado()], [1, [['Trabajo', 'ghp_1234567890123']], [[['active', 'Trabajoghp_123…0123×']], ['añadida: Trabajo (activa) — aplica a los chats que abras a partir de ahora', 'settings-status ok'], ''], ['pega el token', 'settings-status bad']]);
});

test('activar otra y quitar una, una vez cada una aunque se haga doble clic; si falla, lo dice y deja lo elegido', async (t) => {
  const { abrir, peticiones } = montar(t, [CON_DOS, {}, new Error('423')]);
  await abrir();
  await enLaFila(1, 'elegir-clave');
  await enLaFila(1, 'elegir-clave', 2);
  const activa = [filas().map(([c]) => c), estado()];
  await enLaFila(0, 'quitar-clave');
  assert.deepEqual([peticiones.map(([m, b]) => [m, b && b.github.activeId]), activa, filas().map(([, x]) => x), estado()], [[['GET', null], ['PUT', 'b'], ['PUT', 'b']], [['', 'active'], ['activa: <b>Casa</b> — aplica a los chats que abras a partir de ahora', 'settings-status ok']], ['<b>Casa</b>••••×'], ['no se pudo guardar: 423', 'settings-status bad']]);
});

test('con un nombre de más de 24 caracteres no la añade y lo dice; lo escrito se queda', async (t) => {
  const { peticiones } = montar(t, []);
  escribirClave('N'.repeat(3000), 'ghp_1234567890123');
  await clic('anadir-clave');
  assert.deepEqual([peticiones, estado(), pieza('nombre-de-la-clave').value.length, pieza('token-de-github').value], [[], ['el nombre admite como mucho 24 caracteres', 'settings-status bad'], 3000, 'ghp_1234567890123']);
});
