import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirLlamada, conFoto, notasEnviadas, pedidasDeSeguimiento } from './ayudantes-e2e.js';
import { LO_HABLADO_E2E, QUIEN_LLAMA, TELEFONO_E2E } from './constantes-e2e.js';

test('Registrar una llamada al centro: sin teléfono dice que falta; con él y lo hablado, con doble clic, la guarda una sola vez como nota interna, cierra y avisa', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_LLAMA, entorno: conFoto });
  await pagina.click('[data-id="INC1"]');
  await abrirLlamada(pagina);
  await pagina.click(conMarca('guardar-llamada'));
  await pagina.waitForSelector(`${conMarca('error-de-la-llamada')}:not([hidden])`);
  await pagina.fill('[name="phone"]', TELEFONO_E2E);
  assert.equal(await pagina.isHidden(conMarca('error-de-la-llamada')), true);
  await pagina.fill('[name="comment"]', LO_HABLADO_E2E);
  const enviadas = notasEnviadas(pagina);
  await pagina.dblclick(conMarca('guardar-llamada'));
  await pagina.waitForSelector(conMarca('ventana-de-la-llamada'), { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  assert.deepEqual(enviadas, [{ body: `${TELEFONO_E2E} ${LO_HABLADO_E2E}`, tag: 'CALLOK', visibility: 'internal' }]);
  assert.deepEqual(errores, []);
});

test('«No responden» sin un teléfono que valga dice que falta y Escape cierra sin guardar; con él, guarda el intento', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_LLAMA, entorno: conFoto });
  await pagina.click('[data-id="INC1"]');
  await abrirLlamada(pagina);
  const enviadas = notasEnviadas(pagina);
  await pagina.fill('[name="phone"]', '1234');
  await pagina.click(conMarca('no-responden'));
  await pagina.waitForSelector(`${conMarca('error-de-la-llamada')}:not([hidden])`);
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector(conMarca('ventana-de-la-llamada'), { state: 'detached' });
  await abrirLlamada(pagina);
  await pagina.fill('[name="phone"]', TELEFONO_E2E);
  await pagina.click(conMarca('no-responden'));
  await pagina.waitForSelector(conMarca('ventana-de-la-llamada'), { state: 'detached' });
  assert.deepEqual(enviadas, [{ body: `${TELEFONO_E2E} Intentamos contactar con el centro y no responden.`, tag: 'CALLKO', visibility: 'internal' }]);
  assert.deepEqual(errores, []);
});

test('Escape mientras se guarda: la llamada se termina igual, una sola vez, Seguimiento se pone al día y avisa, sin errores', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_LLAMA, entorno: conFoto });
  await pagina.click('[data-id="INC1"]');
  await abrirLlamada(pagina);
  await pagina.route('**/api/issues/INC1/notes', async (ruta) => {
    await new Promise((listo) => { setTimeout(listo, 800); });
    await ruta.continue();
  });
  await pagina.fill('[name="phone"]', TELEFONO_E2E);
  await pagina.fill('[name="comment"]', LO_HABLADO_E2E);
  const enviadas = notasEnviadas(pagina);
  const seguimiento = pedidasDeSeguimiento(pagina);
  await pagina.click(conMarca('guardar-llamada'));
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector(conMarca('ventana-de-la-llamada'), { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`, { timeout: 5_000 });
  assert.deepEqual([enviadas.length, seguimiento.length, errores], [1, 1, []]);
});
