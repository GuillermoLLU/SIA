import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirConSnowflake, actualizacionesDe, arrastrarDeLaTarjetaAlFondo, comprobacionDe } from './ayudantes-e2e.js';
import { PERIODO } from './constantes-e2e.js';

test('Primera carga: con Métricas vacía, Cargar datos trae de Snowflake el periodo elegido con la capa de avance encima y al acabar se abren sus datos', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirConSnowflake(t);
  const actualizaciones = actualizacionesDe(pagina);
  await pagina.click('[data-update]');
  await pagina.click('[data-go]');
  await pagina.waitForSelector(conMarca('capa-de-la-actualizacion'));
  await pagina.waitForSelector('[data-face="servicio"]');
  const { data } = await pedir('/metrics');
  assert.deepEqual([actualizaciones.length, data.meta.rows, await pagina.locator(conMarca('capa-de-la-actualizacion')).count(), errores], [1, 1, 0, []]);
});

test('Actualizar: con datos, un doble clic en el botón actualiza una sola vez y deja Métricas con el botón libre', E2E, async (t) => {
  const { pagina, errores } = await abrirConSnowflake(t, { preparar: (pedir) => pedir('/metrics/update', { method: 'POST', body: PERIODO }) });
  const actualizaciones = actualizacionesDe(pagina);
  await pagina.click('[data-face="servicio"]');
  await pagina.dblclick('[data-update]');
  await pagina.waitForSelector(conMarca('capa-de-la-actualizacion'));
  await pagina.waitForSelector(conMarca('capa-de-la-actualizacion'), { state: 'detached' });
  assert.deepEqual([actualizaciones.length, await pagina.isDisabled('[data-update]'), await pagina.locator('[data-tab]').count() > 0, errores], [1, false, true, []]);
});

test('Fuera de la VPN: el aviso de la red en lugar del avance; Reintentar vuelve a comprobar, arrastrar desde la tarjeta hasta el fondo no lo cierra y un clic en el fondo sí, sin haber actualizado', E2E, async (t) => {
  const { pagina, errores } = await abrirConSnowflake(t, { vpn: 'fuera' });
  const actualizaciones = actualizacionesDe(pagina);
  await pagina.click('[data-update]');
  await pagina.click('[data-go]');
  await pagina.waitForSelector(conMarca('aviso-de-red-de-la-actualizacion'));
  const comprobacion = comprobacionDe(pagina);
  await pagina.click('[data-net-retry]');
  await comprobacion;
  await pagina.waitForSelector('[data-net-retry]:not([disabled])');
  await arrastrarDeLaTarjetaAlFondo(pagina);
  assert.equal(await pagina.isVisible(conMarca('aviso-de-red-de-la-actualizacion')), true);
  await pagina.click(conMarca('aviso-de-red-de-la-actualizacion'), { position: { x: 5, y: 5 } });
  await pagina.waitForSelector(conMarca('aviso-de-red-de-la-actualizacion'), { state: 'detached' });
  assert.deepEqual([actualizaciones.length, await pagina.locator(conMarca('capa-de-la-actualizacion')).count(), await pagina.isDisabled('[data-update]'), errores], [0, 0, false, []]);
});
