import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conChat, conFoto, contarLasPeticiones } from './ayudantes-e2e.js';
import { FILA, QUIEN_MIRA } from './constantes-e2e.js';

test('Abrir la issue: pulsar su fila en la mesa la pide al bridge y abre su pantalla de trabajo en lugar de la mesa, con su chat', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  const pedidas = contarLasPeticiones(pagina);
  await pagina.click(FILA);
  await pagina.waitForSelector(conMarca('pantalla-de-trabajo'));
  await conChat(pagina);
  assert.deepEqual([pedidas, await pagina.$(conMarca('la-mesa')), errores], [['GET'], null, []]);
});

test('Abrir la issue: una doble pulsación en su fila la pide una sola vez', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  const pedidas = contarLasPeticiones(pagina);
  await pagina.dblclick(FILA);
  await pagina.waitForSelector(conMarca('pantalla-de-trabajo'));
  await conChat(pagina);
  assert.deepEqual([pedidas, errores], [['GET'], []]);
});
