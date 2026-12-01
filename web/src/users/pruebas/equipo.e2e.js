import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../ui/pruebas/ayudantes-e2e.js';
import { E2E } from '../../ui/pruebas/constantes.js';
import { GESTORA } from './constantes.js';

test('en Configuración → Equipo se ve el equipo, con la inicial del avatar entera aunque sea un emoji, y «Roles» abre su pantalla; la flecha vuelve a la lista', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: GESTORA });
  await pagina.click('.top-ini');
  await pagina.click('.settings-box[data-pane="equipo"]');
  const fila = pagina.locator('.pp-row', { hasText: 'Gestora 😀 (tú)' });
  await fila.waitFor();
  assert.equal(await fila.locator('.pp-av').textContent(), 'G😀');
  await pagina.click('[data-act="roles"]');
  await pagina.waitForSelector('[data-new-role]:visible');
  await pagina.click('#settings-back');
  await pagina.waitForSelector('[data-roles-screen]', { state: 'hidden' });
  await fila.waitFor();
  assert.deepEqual(errores, []);
});
