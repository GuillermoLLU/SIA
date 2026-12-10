import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clic, escribir, estado, montar, pieza } from './ayudantes.js';
import { CON_USUARIO } from './constantes.js';

test('al abrir Configuración, el usuario guardado y sin mensaje; si no se puede leer, lo dice', async (t) => {
  const { abrir } = montar(t, [CON_USUARIO, new Error('sin bridge')]);
  pieza('estado-de-snowflake').textContent = 'viejo';
  await abrir();
  const leido = [pieza('usuario-de-snowflake').value, estado('estado-de-snowflake')];
  await abrir();
  assert.deepEqual([leido, estado('estado-de-snowflake')], [['ANA@EXT', ['', 'settings-status']], ['no se pudo leer: sin bridge', 'settings-status bad']]);
});

test('guardar manda el usuario tal cual, una sola vez aunque se haga doble clic; si falla, lo dice', async (t) => {
  const { peticiones } = montar(t, [{}, new Error('423')]);
  escribir(pieza('usuario-de-snowflake'), 'PEPA@EXT');
  await clic('guardar-snowflake');
  await clic('guardar-snowflake', 2);
  const bien = estado('estado-de-snowflake');
  await clic('guardar-snowflake');
  assert.deepEqual([peticiones, bien, estado('estado-de-snowflake')], [[['PUT', { snowflake: { user: 'PEPA@EXT' } }], ['PUT', { snowflake: { user: 'PEPA@EXT' } }]], ['guardado ✓ — se usa en la próxima actualización de Métricas', 'settings-status ok'], ['no se pudo guardar: 423', 'settings-status bad']]);
});

test('con un usuario de más de 200 caracteres no guarda y lo dice; el usuario se queda escrito tal cual', async (t) => {
  const { peticiones } = montar(t, []);
  escribir(pieza('usuario-de-snowflake'), `U${'B'.repeat(300)}Z`);
  await clic('guardar-snowflake');
  assert.deepEqual([peticiones, estado('estado-de-snowflake'), pieza('usuario-de-snowflake').value.length], [[], ['el usuario admite como mucho 200 caracteres', 'settings-status bad'], 302]);
});
