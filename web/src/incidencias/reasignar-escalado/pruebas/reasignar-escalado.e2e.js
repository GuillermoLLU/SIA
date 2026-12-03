import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirReasignar, conFoto, enviadas } from './ayudantes-e2e.js';
import { MOTIVO_E2E, QUIEN_REASIGNA } from './constantes-e2e.js';

test('Reasignarme el escalado de otro desde Seguimiento · Equipo: sin compañero dice que falta; a mí, con doble clic, pasa a mi mesa una sola vez con su nota, cierra y avisa', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_REASIGNA, entorno: conFoto });
  await abrirReasignar(pagina);
  await pagina.click(conMarca('reasignar'));
  await pagina.waitForSelector(`${conMarca('error-de-reasignar')}:not([hidden])`);
  await pagina.click('[data-act-form="reassign"] [data-pick-btn]');
  await pagina.click('[data-pick-opt="u-lola"]');
  assert.equal(await pagina.isHidden(conMarca('error-de-reasignar')), true);
  await pagina.fill(conMarca('motivo-de-reasignar'), MOTIVO_E2E);
  const peticiones = enviadas(pagina);
  await pagina.dblclick(conMarca('reasignar'));
  await pagina.waitForSelector(conMarca('ventana-de-reasignar'), { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  assert.deepEqual(peticiones, ['take {}', `notes ${JSON.stringify({ body: MOTIVO_E2E })}`]);
  assert.deepEqual(errores, []);
});

test('Reasignar: Escape con la lista abierta solo la cierra; después cierra la ventana sin reasignar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_REASIGNA, entorno: conFoto });
  await abrirReasignar(pagina);
  const peticiones = enviadas(pagina);
  await pagina.click('[data-act-form="reassign"] [data-pick-btn]');
  await pagina.keyboard.press('Escape');
  assert.equal(await pagina.getAttribute('[data-act-form="reassign"] [data-pick-btn]', 'aria-expanded'), 'false');
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector(conMarca('ventana-de-reasignar'), { state: 'detached' });
  assert.deepEqual([peticiones, errores], [[], []]);
});
