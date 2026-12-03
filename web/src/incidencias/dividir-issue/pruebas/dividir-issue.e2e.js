import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirDividir, abrirLaIssue, conFoto } from './ayudantes-e2e.js';
import { COGIDA, QUIEN_DIVIDE, SEGUNDO_PROBLEMA } from './constantes-e2e.js';

test('Dividir una issue mía: sin el segundo problema dice lo que falta y no cierra; con él y con doble clic, la ventana se cierra con su aviso', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_DIVIDE, cogidas: COGIDA, entorno: conFoto });
  await abrirLaIssue(pagina);
  await abrirDividir(pagina);
  await pagina.fill('[name="newDesc"]', '   ');
  await pagina.press('[name="newTitle"]', 'Enter');
  await pagina.waitForSelector(`${conMarca('error-de-dividir')}:not([hidden])`);
  assert.equal(await pagina.locator(conMarca('ventana-de-dividir')).count(), 1);
  await pagina.fill('[name="newDesc"]', SEGUNDO_PROBLEMA);
  assert.equal(await pagina.isHidden(conMarca('error-de-dividir')), true);
  await pagina.dblclick(conMarca('generar-division'));
  await pagina.waitForSelector(conMarca('ventana-de-dividir'), { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  await abrirDividir(pagina);
  assert.deepEqual(errores, []);
});

test('Cerrar Dividir: pulsar dentro y soltar fuera no la cierra; Escape y Cancelar sí, sin avisar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_DIVIDE, cogidas: COGIDA, entorno: conFoto });
  await abrirLaIssue(pagina);
  await abrirDividir(pagina);
  await pagina.fill('[name="newDesc"]', SEGUNDO_PROBLEMA);
  const caja = await pagina.locator('[name="newDesc"]').boundingBox();
  await pagina.mouse.move(caja.x + 5, caja.y + 5);
  await pagina.mouse.down();
  await pagina.mouse.move(2, 2, { steps: 5 });
  await pagina.mouse.up();
  assert.equal(await pagina.inputValue('[name="newDesc"]'), SEGUNDO_PROBLEMA);
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector(conMarca('ventana-de-dividir'), { state: 'detached' });
  await abrirDividir(pagina);
  await pagina.click('[data-act-cancel]');
  await pagina.waitForSelector(conMarca('ventana-de-dividir'), { state: 'detached' });
  assert.equal(await pagina.isHidden(conMarca('aviso')), true);
  assert.deepEqual(errores, []);
});
