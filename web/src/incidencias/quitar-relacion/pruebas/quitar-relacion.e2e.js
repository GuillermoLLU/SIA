import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, quitadasEnviadas } from './ayudantes-e2e.js';
import { COGIDAS, QUIEN_QUITA } from './constantes-e2e.js';

test('Quitar la relación de Remedy de la issue tuya: solo se ofrece en la suya, no en la de su hermana; con doble clic y tras confirmarlo, deja las notas una vez y avisa en verde de que falta quitarla en Remedy, donde sigue', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_QUITA, entorno: conFoto, cogidas: COGIDAS });
  await pagina.click('[data-list="doing"] [data-id="INC5"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector(`[data-wpanel="related"]:not([hidden]) ${conMarca('arbol')}`);
  const ofrecidas = await pagina.$$eval('[data-quitar-relacion]', (botones) => botones.map((boton) => boton.dataset.child));
  const enviadas = quitadasEnviadas(pagina);
  await pagina.hover('[data-nodo="INC5"]');
  await pagina.dblclick('[data-quitar-relacion][data-child="INC5"]');
  await pagina.click(conMarca('aceptar'));
  const aviso = await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden]):not(.error)`);
  assert.deepEqual([ofrecidas, enviadas, await aviso.textContent(), await pagina.locator(conMarca('arbol')).count(), errores], [
    ['INC5'], [{ child: 'INC5' }], 'Notas [ACT] guardadas. Falta quitar la relación en Remedy: INC5 como hija de INC4.', 1, [],
  ]);
});
