import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirLaVentana, cambiosEnviados, conFoto, elegirCriticidad, guardarApagado, opcionesVisibles } from './ayudantes-e2e.js';
import { MOTIVO_E2E, QUIEN_CAMBIA } from './constantes-e2e.js';

test('Cambiar la criticidad: pulsar la criticidad de la issue abre la ventana sin ofrecer la que ya tiene; Guardar, apagado diciendo qué falta, se enciende con otra y el motivo y, con doble clic, cierra y avisa sin mandar nada', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_CAMBIA, entorno: conFoto });
  await abrirLaVentana(pagina);
  await pagina.click(`${conMarca('ventana-de-cambiar-criticidad')} [data-pick-btn]`);
  const ofrece = await opcionesVisibles(pagina);
  await pagina.click(`${conMarca('ventana-de-cambiar-criticidad')} [data-pick-opt="CRITICAL"]`);
  const apagado = [await guardarApagado(pagina)];
  await pagina.fill(conMarca('motivo-del-cambio-de-criticidad'), MOTIVO_E2E);
  apagado.push(await guardarApagado(pagina));
  const cambios = cambiosEnviados(pagina);
  await pagina.dblclick(conMarca('guardar-la-criticidad'));
  await pagina.waitForSelector(conMarca('ventana-de-cambiar-criticidad'), { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  assert.deepEqual([ofrece, apagado, cambios, errores], [['CRITICAL', 'MEDIUM', 'LOW'], [[true, true], [false, false]], [], []]);
});

test('Cambiar la criticidad: apretar dentro y soltar fuera no cierra la ventana ni pierde lo escrito; Cancelar la cierra sin avisar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_CAMBIA, entorno: conFoto });
  await abrirLaVentana(pagina);
  await elegirCriticidad(pagina, 'LOW');
  await pagina.fill(conMarca('motivo-del-cambio-de-criticidad'), MOTIVO_E2E);
  const motivo = await pagina.locator(conMarca('motivo-del-cambio-de-criticidad')).boundingBox();
  await pagina.mouse.move(motivo.x + 10, motivo.y + 10);
  await pagina.mouse.down();
  await pagina.mouse.move(5, 5);
  await pagina.mouse.up();
  assert.equal(await pagina.locator(conMarca('ventana-de-cambiar-criticidad')).count(), 1);
  assert.equal(await pagina.inputValue(conMarca('motivo-del-cambio-de-criticidad')), MOTIVO_E2E);
  await pagina.click(`${conMarca('ventana-de-cambiar-criticidad')} [data-act-cancel]`);
  await pagina.waitForSelector(conMarca('ventana-de-cambiar-criticidad'), { state: 'detached' });
  assert.deepEqual([await pagina.isVisible(`${conMarca('aviso')}:not([hidden])`), errores], [false, []]);
});
