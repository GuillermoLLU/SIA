import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';
import { LARGO } from './constantes.js';

export const subirPorElHilo = async (t) => {
  const { pagina, decir, hasta } = await abrirChat(t);
  const muelle = pagina.locator(conMarca('muelle'));
  const pulsable = (si) => hasta(async () => assert.equal(await muelle.evaluate((elemento) => getComputedStyle(elemento).pointerEvents !== 'none'), si));
  await decir(LARGO);
  await pagina.locator(conMarca('mensaje-de-copilot')).waitFor();
  await pagina.mouse.move(640, 300);
  await pagina.mouse.wheel(0, -400);
  await pulsable(false);
  return { pagina, pulsable };
};
