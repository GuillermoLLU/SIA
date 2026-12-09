import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';

test('con el oscuro elegido y el candado echado, al volver a abrir SIA la puerta sale ya con los colores del oscuro', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await pagina.click(conMarca('abrir-configuracion'));
  await pagina.click(conMarca('claro-u-oscuro'));
  await pedir('/lock/on', { method: 'POST', body: { key: '1234' } });
  await pagina.reload();
  await pagina.waitForFunction(() => document.body.classList.contains('locked'));
  assert.equal(await pagina.evaluate(() => document.documentElement.style.getPropertyValue('--bg')), '#121212');
  assert.deepEqual(errores, []);
});
