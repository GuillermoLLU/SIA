import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conGrupo, enviadosA, sueltasDe } from './ayudantes-e2e.js';
import { COGIDAS, QUIEN_ANADE } from './constantes-e2e.js';

test('Añadir al grupo desde una tuya que ya está en uno: la caja + de las hijas abre en la pestaña el asistente en Añadir al grupo y, con doble clic, la añade una sola vez y avisa de la relación que falta en Remedy', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_ANADE, entorno: conGrupo, cogidas: COGIDAS });
  await pagina.click('[data-list="doing"] [data-id="INC5"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.click(`${conMarca('arbol')} ${conMarca('anadir-hijas')}`);
  await pagina.waitForSelector('[data-anadir-al-grupo][data-paso="2"] [data-candidata]');
  const sueltas = await sueltasDe(pagina);
  const enviados = enviadosA(pagina);
  await pagina.check('[data-candidata="INC4"]');
  await pagina.dblclick(conMarca('anadir-al-grupo'));
  await pagina.waitForSelector('[data-anadir-al-grupo][data-paso="3"]');
  const aviso = await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden]):not(.error)`);
  assert.deepEqual([sueltas, enviados, await aviso.textContent(), errores], [['INC4'], [['add', { children: ['INC4'] }]], 'Añadida 1 incidencia al grupo, en la mesa de Lola Pérez. Falta establecer la relación en Remedy: INC4 como hija de INC2.', []]);
});
