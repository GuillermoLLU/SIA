import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto } from './ayudantes-e2e.js';
import { QUIEN_MIRA } from './constantes-e2e.js';

test('Buscar relaciones: se abre en la recurrencia con lo buscado por los filtros del método y Escape la cierra', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.click(conMarca('buscar-relaciones'));
  await pagina.waitForSelector(conMarca('formulario-de-relaciones'));
  assert.equal(await pagina.isVisible(conMarca('candidatas')), true);
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector(conMarca('ventana-de-relaciones'), { state: 'detached' });
  assert.deepEqual(errores, []);
});
