import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E, USUARIO } from '../../../ui/pruebas/constantes.js';

test('en la portada del Chat, el atajo abre la paleta, que dice que aún no hay chat, también al describir lo que se busca; Escape la cierra', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: { ...USUARIO, views: ['chat'] } });
  await pagina.locator('[data-ask]').waitFor();
  await pagina.keyboard.press('ControlOrMeta+k');
  await pagina.locator(conMarca('aviso-de-la-paleta')).waitFor();
  await pagina.fill(conMarca('describir-skill'), 'algo');
  await pagina.press(conMarca('describir-skill'), 'Enter');
  await pagina.locator(conMarca('problema-al-describir')).waitFor();
  await pagina.keyboard.press('Escape');
  assert.deepEqual([await pagina.isVisible(conMarca('paleta')), errores], [false, []]);
});
