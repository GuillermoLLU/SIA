import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirLaReclamacion, cambiosEnviados, conFoto, enviarApagado } from './ayudantes-e2e.js';
import { QUIEN_ATIENDE, RECLAMO_E2E } from './constantes-e2e.js';

test('Reclamar en la llamada: en una escalada, Reclamar abre su ventana con Enviar apagado diciendo qué falta; con lo que se reclama y doble clic, cierra, avisa sin mandar nada y deja la llamada abierta', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_ATIENDE, entorno: conFoto });
  await abrirLaReclamacion(pagina);
  const apagado = [await enviarApagado(pagina)];
  await pagina.fill(conMarca('lo-que-se-reclama-en-la-llamada'), RECLAMO_E2E);
  apagado.push(await enviarApagado(pagina));
  const cambios = cambiosEnviados(pagina);
  await pagina.dblclick(conMarca('enviar-la-reclamacion'));
  await pagina.waitForSelector(conMarca('ventana-de-reclamar-en-la-llamada'), { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  assert.deepEqual([apagado, cambios, await pagina.locator('[data-incoming-modal]').count(), errores], [[[true, true], [false, false]], [], 1, []]);
});

test('Reclamar en la llamada: apretar dentro y soltar fuera no la cierra ni pierde lo escrito; Escape cierra solo la reclamación y Cancelar también', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_ATIENDE, entorno: conFoto });
  await abrirLaReclamacion(pagina);
  await pagina.fill(conMarca('lo-que-se-reclama-en-la-llamada'), RECLAMO_E2E);
  const campo = await pagina.locator(conMarca('lo-que-se-reclama-en-la-llamada')).boundingBox();
  await pagina.mouse.move(campo.x + 10, campo.y + 10);
  await pagina.mouse.down();
  await pagina.mouse.move(5, 5);
  await pagina.mouse.up();
  assert.equal(await pagina.inputValue(conMarca('lo-que-se-reclama-en-la-llamada')), RECLAMO_E2E);
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector(conMarca('ventana-de-reclamar-en-la-llamada'), { state: 'detached' });
  assert.equal(await pagina.locator('[data-incoming-modal]').count(), 1);
  await pagina.click(conMarca('reclamar-en-la-llamada'));
  await pagina.click(conMarca('cancelar-la-reclamacion'));
  await pagina.waitForSelector(conMarca('ventana-de-reclamar-en-la-llamada'), { state: 'detached' });
  assert.deepEqual([await pagina.locator('[data-incoming-modal]').count(), await pagina.isVisible(`${conMarca('aviso')}:not([hidden])`), errores], [1, false, []]);
});
