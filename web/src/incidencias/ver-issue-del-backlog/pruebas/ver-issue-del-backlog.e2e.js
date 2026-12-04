import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abiertas, conFoto } from './ayudantes-e2e.js';
import { FILA, QUIEN_REPARTE } from './constantes-e2e.js';

test('Ver una issue del Backlog: al desplegar las notas de Remedy de una issue salen en tarjetas, con solo la más reciente abierta', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_REPARTE, entorno: conFoto });
  await pagina.click(FILA);
  await pagina.click(conMarca('notas-de-remedy'));
  await pagina.waitForSelector(conMarca('nota-de-remedy'));
  assert.deepEqual([await abiertas(pagina), errores], [[true, false], []]);
});

test('Ver una issue del Backlog: pulsar su fila abre su panel, la × lo cierra y Priorizar avisa de que aún no está', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_REPARTE, entorno: conFoto });
  await pagina.click(FILA);
  await pagina.waitForSelector(conMarca('panel-de-la-issue'));
  await pagina.click('[data-prioritize]');
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  await pagina.click('[data-side-close]');
  await pagina.waitForSelector(conMarca('panel-de-la-issue'), { state: 'detached' });
  assert.deepEqual([await pagina.$('[data-side]'), errores], [null, []]);
});

test('Ver una issue del Backlog: un doble clic en «Notas de Remedy» las abre una sola vez', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_REPARTE, entorno: conFoto });
  await pagina.click(FILA);
  await pagina.dblclick(`${conMarca('notas-de-remedy')} summary`);
  await pagina.waitForSelector(conMarca('nota-de-remedy'));
  assert.deepEqual([await pagina.$eval(conMarca('notas-de-remedy'), (d) => d.open), errores], [true, []]);
});
