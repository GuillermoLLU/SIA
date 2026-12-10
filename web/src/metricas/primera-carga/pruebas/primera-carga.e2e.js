import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cargasPedidas, respuestaDeLaCarga } from './ayudantes-e2e.js';

test('Primera carga: con Métricas vacía, Cargar datos abre la ventana; elegir un mes y un doble clic en Cargar datos piden una sola vez la carga de ese periodo', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  const cargas = cargasPedidas(pagina);
  await pagina.click('[data-update]');
  await pagina.waitForSelector(conMarca('ventana-de-la-primera-carga'));
  await pagina.click('[data-pick-month="from:61"]');
  const respuesta = respuestaDeLaCarga(pagina);
  await pagina.dblclick(conMarca('cargar-la-primera-carga'));
  await respuesta;
  await pagina.waitForSelector(conMarca('capa-de-la-actualizacion'), { state: 'detached' });
  assert.equal(await pagina.isVisible(conMarca('ventana-de-la-primera-carga')), false);
  assert.deepEqual([cargas.length, cargas[0].from, errores], [1, '2025-02-01', []]);
});

test('Primera carga: Escape cierra la ventana sin pedir nada', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  const cargas = cargasPedidas(pagina);
  await pagina.click('[data-update]');
  await pagina.waitForSelector(conMarca('ventana-de-la-primera-carga'));
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector(conMarca('ventana-de-la-primera-carga'), { state: 'detached' });
  assert.deepEqual([cargas.length, errores], [0, []]);
});
