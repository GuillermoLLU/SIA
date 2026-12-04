import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { asignadas, conFotoYEquipo } from './ayudantes-e2e.js';
import { ANA, FILA, QUIEN_REPARTE } from './constantes-e2e.js';

test('Asignar desde el Backlog: sin elegir a nadie no asigna y dice que falta a quién; eligiendo, con doble clic, asigna una vez, cierra el panel y avisa', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_REPARTE, entorno: conFotoYEquipo });
  const enviadas = asignadas(pagina);
  await pagina.click(FILA);
  await pagina.waitForSelector('[data-assign-form]');
  await pagina.click('[data-assign-form] button[type="submit"]');
  await pagina.waitForSelector(conMarca('error-de-asignar'));
  const sinElegir = [...enviadas];
  await pagina.click('[data-assign-form] [data-pick-btn]');
  await pagina.click(`[data-assign-form] [data-pick-opt="${ANA}"]`);
  await pagina.dblclick('[data-assign-form] button[type="submit"]');
  await pagina.waitForSelector(conMarca('panel-de-la-issue'), { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  assert.deepEqual([sinElegir, enviadas, errores], [[], [{ to: ANA }], []]);
});
