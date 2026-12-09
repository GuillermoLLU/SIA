import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirConexiones } from './ayudantes-e2e.js';

test('Snowflake: se guarda el usuario, con doble clic una sola vez', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await abrirConexiones(pagina);
  await pagina.fill(conMarca('usuario-de-snowflake'), 'ELENA@EXT.PRUEBA.TEST');
  const guardados = [];
  pagina.on('request', (r) => { if (r.method() === 'PUT' && r.url().endsWith('/api/config')) guardados.push(r.url()); });
  await pagina.dblclick(conMarca('guardar-snowflake'));
  await pagina.waitForSelector(`${conMarca('estado-de-snowflake')}.ok`);
  assert.deepEqual([guardados.length, (await pedir('/config')).snowflake.user], [1, 'ELENA@EXT.PRUEBA.TEST']);
  assert.deepEqual(errores, []);
});
