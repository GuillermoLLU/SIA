import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFotoYAntecedentes, quitadosEnviados } from './ayudantes-e2e.js';
import { COGIDAS, QUIEN_QUITA } from './constantes-e2e.js';

test('Quitar el antecedente de una issue tuya sola: con el icono de quitar enlace y doble clic, tras confirmarlo, lo quita una vez, avisa y se queda sin familia, con la caja + para buscar relaciones', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_QUITA, entorno: conFotoYAntecedentes, cogidas: COGIDAS });
  await pagina.click('[data-list="doing"] [data-id="INC5"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector(`[data-wpanel="related"]:not([hidden]) ${conMarca('antecedentes')}`);
  const ofrecidos = await pagina.$$eval('[data-quitar-antecedente]', (botones) => botones.map((boton) => boton.dataset.background));
  const enviados = quitadosEnviados(pagina);
  await pagina.hover('[data-nodo="INC6"]');
  await pagina.dblclick('[data-quitar-antecedente][data-background="INC6"]');
  await pagina.click(conMarca('aceptar'));
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  await pagina.waitForSelector(conMarca('buscar-relaciones'));
  assert.deepEqual([ofrecidos, enviados, errores], [['INC6'], [{ background: 'INC6' }], []]);
});
