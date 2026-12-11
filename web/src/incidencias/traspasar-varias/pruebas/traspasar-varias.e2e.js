import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirLaVentana, conFoto, notasEnviadas } from './ayudantes-e2e.js';
import { COGIDAS, MOTIVO_E2E, NOTA_E2E, QUIEN_TRASPASA } from './constantes-e2e.js';

test('Traspasar varias a otro equipo: con doble clic abre una ventana con las mías en curso y escaladas; sin motivo dice que falta; con él, con doble clic, manda una sola vez la nota para todas, cierra y avisa', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_TRASPASA, cogidas: COGIDAS, entorno: conFoto });
  await abrirLaVentana(pagina);
  assert.equal(await pagina.locator(conMarca('ventana-de-traspasar-varias')).count(), 1);
  assert.deepEqual(await pagina.locator('[data-tv-issue]').evaluateAll((casillas) => casillas.map((c) => c.dataset.tvIssue)), ['INC1', 'INC2']);
  assert.equal(await pagina.isDisabled(conMarca('traspasar-varias')), true);
  await pagina.click('[data-tv-all]');
  await pagina.click('[data-tv-mode="team"]');
  await pagina.click('[data-tv-pane="team"] [data-pick-btn]');
  await pagina.click('[data-pick-opt="teleco"]');
  await pagina.click(conMarca('traspasar-varias'));
  await pagina.waitForSelector(`${conMarca('error-del-traspaso-de-varias')}:not([hidden])`);
  const notas = notasEnviadas(pagina);
  await pagina.fill(conMarca('motivo-del-traspaso-de-varias'), MOTIVO_E2E);
  await pagina.dblclick(conMarca('traspasar-varias'));
  await pagina.waitForSelector(conMarca('ventana-de-traspasar-varias'), { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  assert.deepEqual(notas, [{ ids: ['INC1', 'INC2'], body: NOTA_E2E }]);
  assert.deepEqual(errores, []);
});

test('Traspasar varias: apretar dentro y soltar fuera no cierra la ventana ni pierde lo marcado; Cancelar la cierra sin traspasar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_TRASPASA, cogidas: COGIDAS, entorno: conFoto });
  await abrirLaVentana(pagina);
  await pagina.click('[data-tv-issue="INC1"]');
  await pagina.fill(conMarca('motivo-del-traspaso-de-varias'), MOTIVO_E2E);
  const motivo = await pagina.locator(conMarca('motivo-del-traspaso-de-varias')).boundingBox();
  await pagina.mouse.move(motivo.x + 10, motivo.y + 10);
  await pagina.mouse.down();
  await pagina.mouse.move(5, 5);
  await pagina.mouse.up();
  assert.equal(await pagina.locator(conMarca('ventana-de-traspasar-varias')).count(), 1);
  assert.equal(await pagina.isChecked('[data-tv-issue="INC1"]'), true);
  assert.equal(await pagina.inputValue(conMarca('motivo-del-traspaso-de-varias')), MOTIVO_E2E);
  const notas = notasEnviadas(pagina);
  await pagina.click('[data-act-cancel]');
  await pagina.waitForSelector(conMarca('ventana-de-traspasar-varias'), { state: 'detached' });
  assert.deepEqual([notas, errores], [[], []]);
});
