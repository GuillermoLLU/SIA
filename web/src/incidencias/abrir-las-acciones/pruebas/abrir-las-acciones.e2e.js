import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirElContacto, abrirLaIssue, arrastrarHastaLaEsquina, cerrada, conFoto, cuantas, elegir } from './ayudantes-e2e.js';
import { COGIDAS, ESQUINA, MENSAJE, QUIEN_TRABAJA } from './constantes-e2e.js';

const abrir = (t) => abrirSia(t, { usuario: QUIEN_TRABAJA, entorno: conFoto, cogidas: COGIDAS });

test('Abrir las acciones: la ventana de una acción se cierra con Cancelar y pulsando fuera; apretar dentro y soltar fuera no la cierra ni pierde lo escrito', E2E, async (t) => {
  const { pagina, errores } = await abrir(t);
  await abrirLaIssue(pagina);
  await abrirElContacto(pagina);
  await pagina.click('[data-act-cancel]');
  await cerrada(pagina);
  await abrirElContacto(pagina);
  await pagina.click(conMarca('ventana-del-contacto'), ESQUINA);
  await cerrada(pagina);
  await abrirElContacto(pagina);
  await pagina.fill(conMarca('mensaje-al-centro'), MENSAJE);
  await arrastrarHastaLaEsquina(pagina, 'mensaje-al-centro');
  assert.deepEqual([await cuantas(pagina, 'ventana-del-contacto'), await pagina.inputValue(conMarca('mensaje-al-centro')), errores], [1, MENSAJE, []]);
});

test('Abrir las acciones: Abrir WAR-ROOM avisa y deja la pantalla de trabajo como estaba', E2E, async (t) => {
  const { pagina, errores } = await abrir(t);
  await abrirLaIssue(pagina);
  await elegir(pagina, '[data-act="warroom"]');
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  assert.deepEqual([await cuantas(pagina, 'pantalla-de-trabajo'), errores], [1, []]);
});

test('Abrir las acciones: desde Seguimiento, «Traspasar» de una mía abre su traspaso y «Reasignar» de un escalado del equipo, su reasignación', E2E, async (t) => {
  const { pagina, errores } = await abrir(t);
  await pagina.hover('[data-list="waiting"] [data-id="INC2"]');
  await pagina.click('[data-desk-transfer]');
  await pagina.waitForSelector(conMarca('ventana-del-traspaso'));
  await pagina.click('[data-act-cancel]');
  await pagina.click('[data-follow="team"]');
  await pagina.hover('[data-list="waiting"] [data-id="INC3"]');
  await pagina.click('[data-esc-reassign]');
  await pagina.waitForSelector(conMarca('ventana-de-reasignar'));
  assert.deepEqual([await cuantas(pagina, 'ventana-del-traspaso'), await cuantas(pagina, 'ventana-de-reasignar'), errores], [0, 1, []]);
});
