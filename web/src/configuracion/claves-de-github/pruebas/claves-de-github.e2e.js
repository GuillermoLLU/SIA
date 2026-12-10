import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirConexiones } from './ayudantes-e2e.js';

test('GitHub: añadir una clave con doble clic la guarda una vez y activa; sin token, lo pide; quitarla la deja sin claves', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await abrirConexiones(pagina);
  await pagina.fill(conMarca('nombre-de-la-clave'), 'Trabajo');
  await pagina.fill(conMarca('token-de-github'), 'ghp_token_de_prueba_1234');
  await pagina.dblclick(conMarca('anadir-clave'));
  await pagina.waitForSelector(`${conMarca('estado-de-github')}.ok`);
  const guardada = (await pedir('/config')).github;
  await pagina.click(conMarca('anadir-clave'));
  await pagina.waitForSelector(`${conMarca('estado-de-github')}.bad`);
  await pagina.click(conMarca('quitar-clave'));
  await pagina.waitForFunction((marca) => document.querySelector(marca).textContent === 'Sin claves guardadas.', conMarca('claves-de-github'));
  assert.deepEqual([guardada.keys.map((k) => [k.name, k.token]), guardada.activeId === guardada.keys[0].id, (await pedir('/config')).github.keys], [[['Trabajo', 'ghp_token_de_prueba_1234']], true, []]);
  assert.deepEqual(errores, []);
});

test('GitHub: pegar un nombre de más de 24 caracteres no la añade ni lo corta: lo dice y no guarda nada', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await abrirConexiones(pagina);
  await pagina.fill(conMarca('nombre-de-la-clave'), 'N'.repeat(3000));
  await pagina.fill(conMarca('token-de-github'), 'ghp_token_de_prueba_1234');
  await pagina.click(conMarca('anadir-clave'));
  await pagina.waitForSelector(`${conMarca('estado-de-github')}.bad`);
  assert.deepEqual([(await pagina.inputValue(conMarca('nombre-de-la-clave'))).length, (await pedir('/config')).github ?? null], [3000, null]);
  assert.deepEqual(errores, []);
});
