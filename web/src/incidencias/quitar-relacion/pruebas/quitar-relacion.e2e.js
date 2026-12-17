import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFotoDeRemedy, conFotoYEnlaces, quitadasEnviadas } from './ayudantes-e2e.js';
import { COGIDAS, QUIEN_QUITA } from './constantes-e2e.js';

test('Quitar la relación de SIA de la issue tuya: solo se ofrece en la suya, no en la de su hermana; con el icono de quitar enlace y doble clic, tras confirmarlo, la quita una vez, avisa y se queda sin familia, con la caja + para buscar relaciones', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_QUITA, entorno: conFotoYEnlaces, cogidas: COGIDAS });
  await pagina.click('[data-list="doing"] [data-id="INC5"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector(`[data-wpanel="related"]:not([hidden]) ${conMarca('arbol')}`);
  assert.deepEqual(await pagina.$$eval('[data-quitar-relacion]', (botones) => botones.map((boton) => boton.dataset.child)), ['INC5']);
  const enviadas = quitadasEnviadas(pagina);
  await pagina.hover('[data-nodo="INC5"]');
  await pagina.dblclick('[data-quitar-relacion][data-child="INC5"]');
  await pagina.click(conMarca('aceptar'));
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  await pagina.waitForSelector(conMarca('buscar-relaciones'));
  assert.deepEqual([enviadas, errores], [[{ child: 'INC5' }], []]);
});

test('Quitar la relación que viene de Remedy de la issue tuya: con el icono y tras confirmarlo, la anula en SIA, avisa en verde y se queda sin familia', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_QUITA, entorno: conFotoDeRemedy, cogidas: COGIDAS });
  await pagina.click('[data-list="doing"] [data-id="INC5"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector(`[data-wpanel="related"]:not([hidden]) ${conMarca('arbol')}`);
  const enviadas = quitadasEnviadas(pagina);
  await pagina.hover('[data-nodo="INC5"]');
  await pagina.click('[data-quitar-relacion][data-child="INC5"]');
  await pagina.click(conMarca('aceptar'));
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden]):not(.error)`);
  await pagina.waitForSelector(conMarca('buscar-relaciones'));
  assert.deepEqual([enviadas, await pagina.locator(conMarca('arbol')).count(), errores], [[{ child: 'INC5' }], 0, []]);
});
