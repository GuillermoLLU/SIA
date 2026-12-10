import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { consultasPedidas } from './ayudantes-e2e.js';

test('Construir SQL: desde los tres puntos de Métricas, un doble clic en Construir la pide una sola vez y la enseña con Copiar; Escape cierra', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  const pedidas = consultasPedidas(pagina);
  await pagina.click('[data-more]');
  await pagina.click('[data-open-sql]');
  await pagina.waitForSelector(conMarca('ventana-de-la-consulta'));
  await pagina.dblclick(conMarca('construir-la-consulta'));
  await pagina.waitForSelector(`${conMarca('la-consulta')}:not([hidden])`);
  assert.equal(await pagina.isVisible(conMarca('copiar-la-consulta')), true);
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector(conMarca('ventana-de-la-consulta'), { state: 'detached' });
  assert.deepEqual([pedidas.length, errores], [1, []]);
});
