import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirElBacklog, contarLasPeticiones, filas } from './ayudantes-e2e.js';

test('Ver el Backlog: salen las libres; una tarjeta filtra y pulsada otra vez lo quita; el buscador acota', E2E, async (t) => {
  const { pagina, errores } = await abrirElBacklog(t);
  const todas = await filas(pagina);
  await pagina.click('[data-key="origin"][data-value="sisu"]');
  const sisu = await filas(pagina);
  await pagina.click('[data-key="origin"][data-value="sisu"]');
  await pagina.fill('[data-q]', 'inc3');
  assert.deepEqual([todas, sisu, await filas(pagina), errores], [['INC1', 'INC2', 'INC3'], ['INC2'], ['INC3'], []]);
});

test('Ver el Backlog: la fecha de la foto vuelve a pedir la cola, una vez aunque se pulse dos', E2E, async (t) => {
  const { pagina, errores } = await abrirElBacklog(t);
  const pedidas = contarLasPeticiones(pagina);
  await pagina.dblclick('[data-reload]');
  await pagina.waitForSelector('[data-reload]:not([disabled])');
  assert.deepEqual([pedidas, await filas(pagina), errores], [['GET'], ['INC1', 'INC2', 'INC3'], []]);
});

test('Ver el Backlog: un doble clic en una tarjeta filtra una vez', E2E, async (t) => {
  const { pagina, errores } = await abrirElBacklog(t);
  await pagina.dblclick('[data-key="severity"][data-value="CRITICAL"]');
  assert.deepEqual([await filas(pagina), await pagina.getAttribute('[data-key="severity"][data-value="CRITICAL"]', 'aria-pressed'), errores], [['INC2'], 'true', []]);
});
