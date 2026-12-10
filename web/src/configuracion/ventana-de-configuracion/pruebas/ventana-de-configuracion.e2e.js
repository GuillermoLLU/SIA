import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirConfiguracion } from './ayudantes-e2e.js';

test('Configuración: las cajas con la versión; una caja abre su sección, la flecha vuelve, y se cierra con la ×', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  await abrirConfiguracion(pagina);
  await pagina.waitForFunction((marca) => /^SIA v/.test(document.querySelector(marca).textContent), conMarca('version-de-sia'));
  await pagina.click(conMarca('abrir-conexiones'));
  await pagina.waitForSelector(conMarca('conexiones'), { state: 'visible' });
  const enLaSeccion = await pagina.isHidden(conMarca('inicio-de-configuracion'));
  await pagina.click(conMarca('volver-en-configuracion'));
  await pagina.waitForSelector(conMarca('inicio-de-configuracion'), { state: 'visible' });
  await pagina.click(conMarca('cerrar-configuracion'));
  await pagina.waitForSelector(conMarca('ventana-de-configuracion'), { state: 'hidden' });
  assert.deepEqual([enLaSeccion, await pagina.isHidden(conMarca('conexiones'))], [true, true]);
  assert.deepEqual(errores, []);
});

test('un clic en el fondo la cierra; empezar a pulsar dentro y soltar fuera, no', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  await abrirConfiguracion(pagina);
  const titulo = await pagina.locator(conMarca('titulo-de-configuracion')).boundingBox();
  await pagina.mouse.move(titulo.x + 5, titulo.y + 5);
  await pagina.mouse.down();
  await pagina.mouse.move(5, 5, { steps: 5 });
  await pagina.mouse.up();
  const sigue = await pagina.isVisible(conMarca('ventana-de-configuracion'));
  await pagina.mouse.click(5, 5);
  await pagina.waitForSelector(conMarca('ventana-de-configuracion'), { state: 'hidden' });
  assert.equal(sigue, true);
  assert.deepEqual(errores, []);
});
