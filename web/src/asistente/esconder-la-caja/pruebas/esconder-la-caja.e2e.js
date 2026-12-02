import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';
import { LARGO } from './constantes.js';

test('la caja se esconde al subir por el hilo y vuelve al acercar el puntero y al llegar abajo', E2E, async (t) => {
  const { pagina, decir, hasta } = await abrirChat(t);
  const pulsable = (si) => hasta(async () => assert.equal(await pagina.locator(conMarca('muelle')).evaluate((muelle) => getComputedStyle(muelle).pointerEvents !== 'none'), si));
  await decir(LARGO);
  await pagina.locator(conMarca('mensaje-de-copilot')).waitFor();
  await pagina.mouse.move(640, 300);
  await pagina.mouse.wheel(0, -400);
  await pulsable(false);
  await pagina.mouse.move(640, 780);
  await pulsable(true);
  await pagina.mouse.move(640, 300);
  await pagina.mouse.wheel(0, -400);
  await pulsable(false);
  await pagina.mouse.wheel(0, 100_000);
  await pulsable(true);
});
