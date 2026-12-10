import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clic, escribir, estado, montar, pieza } from './ayudantes.js';
import { CON_REMEDY } from './constantes.js';

test('al abrir Configuración, lo guardado en sus campos y sin mensaje; si no se puede leer, lo dice', async (t) => {
  const { abrir } = montar(t, [CON_REMEDY]);
  pieza('estado-de-remedy').textContent = 'viejo';
  await abrir();
  assert.deepEqual([pieza('url-de-remedy').value, pieza('usuario-de-remedy').value, pieza('contrasena-de-remedy').value, estado('estado-de-remedy')], ['https://remedy.x.com', 'ana', 'p', ['', 'settings-status']]);
  const fallo = montar(t, [new Error('sin bridge')]);
  await fallo.abrir();
  assert.deepEqual(estado('estado-de-remedy'), ['no se pudo leer: sin bridge', 'settings-status bad']);
});

test('guardar manda lo escrito limpio, una sola vez aunque se haga doble clic, y lo dice; si no se puede, por qué', async (t) => {
  const { peticiones } = montar(t, [{}, new Error('423')]);
  escribir(pieza('url-de-remedy'), ' https://r.y.com/ ');
  escribir(pieza('usuario-de-remedy'), ' ana ');
  escribir(pieza('contrasena-de-remedy'), 'clave');
  await clic('guardar-remedy');
  await clic('guardar-remedy', 2);
  assert.deepEqual([peticiones, estado('estado-de-remedy')], [[['PUT', '/config', { remedy: { baseUrl: 'https://r.y.com', user: 'ana', password: 'clave' } }]], ['guardado ✓', 'settings-status ok']]);
  await clic('guardar-remedy');
  assert.deepEqual(estado('estado-de-remedy'), ['no se pudo guardar: 423', 'settings-status bad']);
});

test('probar guarda y entra: quién lee y dónde, una sola vez aunque se haga doble clic; si no entra, su motivo', async (t) => {
  const { peticiones } = montar(t, [{}, { ok: true, user: 'ana', url: 'https://r' }, {}, new Error('Usuario o contraseña de Remedy incorrectos.')]);
  escribir(pieza('url-de-remedy'), 'https://r');
  await clic('probar-remedy');
  await clic('probar-remedy', 2);
  assert.deepEqual([peticiones.map(([metodo, ruta]) => `${metodo} ${ruta}`), estado('estado-de-remedy')], [['PUT /config', 'POST /config/remedy/check'], ['conectado ✓ — ana lee incidencias en https://r', 'settings-status ok']]);
  await clic('probar-remedy');
  assert.deepEqual(estado('estado-de-remedy'), ['Usuario o contraseña de Remedy incorrectos.', 'settings-status bad']);
});
