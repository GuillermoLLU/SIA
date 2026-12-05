import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';
import { CON_LO_BUSCADO } from './constantes.js';

export const abrirBusqueda = async (t) => {
  const chat = await abrirChat(t);
  await chat.decir(CON_LO_BUSCADO);
  await chat.pagina.locator(conMarca('mensaje-de-copilot')).waitFor();
  await chat.pagina.keyboard.press('ControlOrMeta+f');
  return {
    ...chat,
    campo: chat.pagina.locator(conMarca('buscar-en-el-chat')),
    cuenta: (texto) => chat.hasta(async () => assert.equal(await chat.pagina.innerText(conMarca('cuenta-de-la-busqueda')), texto)),
  };
};
