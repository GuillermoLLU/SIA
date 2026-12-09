import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { arrastrarUnPoco, estado } from './ayudantes-e2e.js';
import { DE_TODO } from './constantes-e2e.js';

test('pulsar la inicial abre Configuración', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: DE_TODO });
  await pagina.click(conMarca('abrir-configuracion'));
  await pagina.waitForSelector(conMarca('ventana-de-configuracion'), { state: 'visible' });
  assert.deepEqual(errores, []);
});

test('arrastrar la inicial un poco y soltar no bloquea ni abre Configuración: todo vuelve a su sitio', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: DE_TODO });
  await pagina.locator(conMarca('abrir-configuracion')).waitFor();
  await arrastrarUnPoco(pagina);
  assert.deepEqual([await estado(pagina), await pagina.isHidden(conMarca('ventana-de-configuracion')), (await pedir('/lock')).locked], [[false, ''], true, false]);
  assert.deepEqual(errores, []);
});

test('con doble clic en la inicial, Configuración se abre y se queda abierta', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: DE_TODO });
  await pagina.dblclick(conMarca('abrir-configuracion'));
  await pagina.waitForSelector(conMarca('ventana-de-configuracion'), { state: 'visible' });
  await pagina.waitForTimeout(500);
  assert.equal(await pagina.isVisible(conMarca('ventana-de-configuracion')), true);
  assert.deepEqual(errores, []);
});

test('con doble clic en el botón del Chat, el Chat se abre y se queda abierto', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: DE_TODO });
  await pagina.waitForSelector(conMarca('vista-de-la-mesa'), { state: 'visible' });
  await pagina.dblclick(conMarca('ir-al-chat'));
  await pagina.waitForSelector(conMarca('vista-del-chat'), { state: 'visible' });
  await pagina.waitForTimeout(500);
  assert.deepEqual([await pagina.isVisible(conMarca('vista-del-chat')), await pagina.isHidden(conMarca('vista-de-la-mesa'))], [true, true]);
  assert.deepEqual(errores, []);
});
