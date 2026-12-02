import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirProveedores } from './ayudantes-e2e.js';

test('iniciar sesión por código: los pasos con el código y, al autorizar en GitHub, la cuenta', E2E, async (t) => {
  const { pagina, errores, autorizar } = await abrirProveedores(t);
  await pagina.click(conMarca('entrar-en-copilot'));
  await pagina.locator(conMarca('pasos-de-entrada')).waitFor();
  assert.deepEqual([await pagina.textContent(conMarca('codigo-de-entrada')), await pagina.getAttribute(conMarca('abrir-github'), 'href')], ['AB12-CD34', 'https://github.com/login/device']);
  autorizar();
  await pagina.locator(conMarca('salir-de-copilot')).waitFor();
  assert.deepEqual([await pagina.textContent(conMarca('estado-de-copilot')), await pagina.isHidden(conMarca('pasos-de-entrada')), errores], ['ana', true, []]);
});

test('cerrar la sesión, tras confirmarlo', E2E, async (t) => {
  const { pagina, errores } = await abrirProveedores(t, { conCuenta: true });
  await pagina.click(conMarca('salir-de-copilot'));
  await pagina.click(conMarca('aceptar'));
  await pagina.locator(conMarca('salir-de-copilot')).waitFor({ state: 'hidden' });
  assert.deepEqual([await pagina.textContent(conMarca('insignia-de-copilot')), errores], ['Sin sesión', []]);
});
