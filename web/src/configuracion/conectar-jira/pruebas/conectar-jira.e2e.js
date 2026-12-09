import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirConexiones } from './ayudantes-e2e.js';

test('Jira: se guarda la URL sin barra final y el token, con doble clic una sola vez, y al volver a abrir sale lo guardado', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await abrirConexiones(pagina);
  await pagina.fill(conMarca('url-de-jira'), 'https://jira.prueba.test/jira/');
  await pagina.fill(conMarca('token-de-jira'), 'token-de-prueba');
  const guardados = [];
  pagina.on('request', (r) => { if (r.method() === 'PUT' && r.url().endsWith('/api/config')) guardados.push(r.url()); });
  await pagina.dblclick(conMarca('guardar-jira'));
  await pagina.waitForSelector(`${conMarca('estado-de-jira')}.ok`);
  await pagina.reload();
  await abrirConexiones(pagina);
  await pagina.waitForFunction((marca) => document.querySelector(marca).value !== '', conMarca('url-de-jira'));
  assert.deepEqual([guardados.length, (await pedir('/config')).jira, await pagina.inputValue(conMarca('url-de-jira'))], [1, { baseUrl: 'https://jira.prueba.test/jira', token: 'token-de-prueba' }, 'https://jira.prueba.test/jira']);
  assert.deepEqual(errores, []);
});
