import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirTraspasar, conFoto, notasEnviadas } from './ayudantes-e2e.js';
import { COGIDA, MOTIVO_E2E, QUIEN_TRASPASA } from './constantes-e2e.js';

test('Traspasar una issue mía a otro equipo: sin equipo dice que falta; con él y el motivo, con doble clic, deja la nota una sola vez, cierra y avisa', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_TRASPASA, cogidas: COGIDA, entorno: conFoto });
  await pagina.click('[data-id="INC1"]');
  await abrirTraspasar(pagina);
  await pagina.click('[data-transfer-mode="team"]');
  await pagina.fill(conMarca('motivo-del-traspaso'), MOTIVO_E2E);
  await pagina.click(conMarca('traspasar'));
  await pagina.waitForSelector(`${conMarca('error-del-traspaso')}:not([hidden])`);
  await pagina.click('[data-transfer-pane="team"] [data-pick-btn]');
  await pagina.click('[data-pick-opt="teleco"]');
  assert.equal(await pagina.isHidden(conMarca('error-del-traspaso')), true);
  const enviadas = notasEnviadas(pagina);
  await pagina.dblclick(conMarca('traspasar'));
  await pagina.waitForSelector(conMarca('ventana-del-traspaso'), { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  assert.deepEqual(enviadas, [{ body: `Traspasada a Telecomunicaciones: ${MOTIVO_E2E}` }]);
  assert.deepEqual(errores, []);
});

test('Traspasar sin compañeros que conozcan su origen: el selector lo dice; Escape cierra la lista de equipos y después la ventana, sin traspasar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_TRASPASA, cogidas: COGIDA, entorno: conFoto });
  await pagina.click('[data-id="INC1"]');
  await abrirTraspasar(pagina);
  assert.equal(await pagina.isDisabled('[data-transfer-pane="person"] [data-pick-btn]'), true);
  const enviadas = notasEnviadas(pagina);
  await pagina.click('[data-transfer-mode="team"]');
  await pagina.click('[data-transfer-pane="team"] [data-pick-btn]');
  await pagina.keyboard.press('Escape');
  assert.equal(await pagina.getAttribute('[data-transfer-pane="team"] [data-pick-btn]', 'aria-expanded'), 'false');
  assert.equal(await pagina.locator(conMarca('ventana-del-traspaso')).count(), 1);
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector(conMarca('ventana-del-traspaso'), { state: 'detached' });
  assert.deepEqual([enviadas, errores], [[], []]);
});
