import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { escribir } from '../../compartido/pruebas/ayudantes-e2e.js';
import { abrirBusqueda } from './ayudantes-e2e.js';

test('cuenta lo hallado y va de uno a otro en círculo', E2E, async (t) => {
  const { pagina, errores, campo, cuenta } = await abrirBusqueda(t);
  await campo.fill('zapato ');
  await cuenta('1/4');
  await campo.press('Shift+Enter');
  await cuenta('4/4');
  await campo.press('Enter');
  await cuenta('1/4');
  await pagina.click(conMarca('hallado-siguiente'));
  await cuenta('2/4');
  await pagina.click(conMarca('hallado-anterior'));
  await cuenta('1/4');
  assert.deepEqual(errores, []);
});

test('lo que no está, por largo o raro que sea, no se halla', E2E, async (t) => {
  const { errores, campo, cuenta } = await abrirBusqueda(t);
  for (const buscado of ['inexistente 😀 (', 'lorem ipsum '.repeat(10_000)]) {
    await campo.fill(buscado);
    await cuenta('Nada');
  }
  assert.deepEqual(errores, []);
});

test('con la búsqueda abierta, lo que se envía se envía una vez', E2E, async (t) => {
  const { pagina, dichos, hasta, campo } = await abrirBusqueda(t);
  await campo.fill('lorem ipsum '.repeat(10_000));
  await escribir(pagina, 'mientras busco');
  await hasta(async () => assert.deepEqual([dichos().at(-1), await pagina.inputValue(conMarca('caja-del-chat'))], ['mientras busco', '']));
});

test('al cerrarla se vuelve a la caja', E2E, async (t) => {
  const { pagina, campo } = await abrirBusqueda(t);
  await campo.press('Escape');
  await campo.waitFor({ state: 'hidden' });
  assert.equal(await pagina.locator(conMarca('caja-del-chat')).evaluate((caja) => caja === document.activeElement), true);
});
