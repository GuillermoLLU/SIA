import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, conFotoYResuelta } from './ayudantes-e2e.js';
import { CERRADA, PASOS, QUIEN_MIRA } from './constantes-e2e.js';

test('El detalle de la issue: al abrirla sale en su pestaña, con un paso del historial por cada cambio de estado y, sin resolver en SIA, sin tipo de incidencia', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.waitForSelector(`[data-wpanel="detail"]:not([hidden]) ${conMarca('historial')}`);
  assert.deepEqual([await pagina.$eval(conMarca('historial'), (lista) => lista.children.length), await pagina.locator(conMarca('tipo-de-incidencia')).count(), errores], [PASOS, 0, []]);
});

test('El detalle de una issue resuelta en SIA: su tipo de incidencia es la categoría confirmada, con el aviso de cambiarla también en Remedy', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFotoYResuelta });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.waitForSelector(`[data-wpanel="detail"]:not([hidden]) ${conMarca('tipo-de-incidencia')}`);
  assert.deepEqual([(await pagina.textContent(conMarca('tipo-de-incidencia'))).startsWith(CERRADA), await pagina.isVisible(conMarca('cambiar-en-remedy')), errores], [true, true, []]);
});
