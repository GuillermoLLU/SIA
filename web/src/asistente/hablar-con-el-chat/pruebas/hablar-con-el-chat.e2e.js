import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat, conCortes, escribir } from '../../compartido/pruebas/ayudantes-e2e.js';

test('lo que no se puede enviar se dice y se queda escrito', E2E, async (t) => {
  const { pagina, dichos } = await abrirChat(t);
  const { cortar } = await conCortes(pagina);
  await pagina.locator(conMarca('mensaje-mio')).waitFor();
  await cortar();
  await escribir(pagina, 'sin conexión');
  await pagina.locator(conMarca('caja-del-dialogo')).waitFor();
  assert.deepEqual([await pagina.inputValue(conMarca('caja-del-chat')), dichos()], ['sin conexión', ['hola']]);
});
