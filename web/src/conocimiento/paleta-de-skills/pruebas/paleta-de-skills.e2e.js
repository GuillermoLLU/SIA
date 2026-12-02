import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';

test('el atajo abre la paleta; sin chat lo dice y describir lo que se busca vacío se rechaza; Escape la cierra', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  await pagina.locator(conMarca('abrir-configuracion')).waitFor();
  await pagina.keyboard.press('ControlOrMeta+k');
  await pagina.locator(conMarca('aviso-de-la-paleta')).waitFor();
  await pagina.locator(conMarca('describir-skill')).press('Enter');
  await pagina.locator(conMarca('problema-al-describir')).waitFor();
  await pagina.keyboard.press('Escape');
  assert.deepEqual([await pagina.isVisible(conMarca('paleta')), errores], [false, []]);
});
