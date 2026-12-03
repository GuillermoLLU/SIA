import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, devoluciones } from './ayudantes-e2e.js';
import { COGIDA, QUIEN_DEVUELVE } from './constantes-e2e.js';

test('Devolver a la cola: pregunta; cancelar no la devuelve; con doble clic y aceptar, la devuelve una sola vez, avisa y vuelve a la mesa', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_DEVUELVE, entorno: conFoto, cogidas: [COGIDA] });
  const enviadas = devoluciones(pagina);
  await pagina.click('[data-id="INC1"]');
  await pagina.click('[data-more]');
  await pagina.click('[data-release]');
  await pagina.click(conMarca('cancelar'));
  await pagina.waitForSelector(conMarca('dialogo'), { state: 'hidden' });
  await pagina.click('[data-more]');
  await pagina.dblclick('[data-release]');
  await pagina.click(conMarca('aceptar'));
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  await pagina.waitForSelector('[data-release]', { state: 'detached' });
  assert.deepEqual([enviadas.length, errores], [1, []]);
});
