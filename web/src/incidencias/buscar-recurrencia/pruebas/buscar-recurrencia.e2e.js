import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirElAsistente, candidatasDe, conFoto, enPaso, enviadosA } from './ayudantes-e2e.js';
import { COGIDAS, PROBLEMA, QUIEN_BUSCA } from './constantes-e2e.js';

test('Buscar recurrencia en una tuya sin relaciones, que al principio solo enseña la caja + y busca dentro de la pestaña Relaciones: Ninguna, crear un grupo con doble clic una sola vez, con la más antigua de padre y el aviso de lo que falta en Remedy, y terminar con un antecedente, que abre la padre, aún sin familia hasta que se relacionen en Remedy', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_BUSCA, entorno: conFoto, cogidas: COGIDAS });
  const soloElBoton = await abrirElAsistente(pagina);
  const enLaPestana = await pagina.locator('[data-wpanel="related"] [data-recurrencia]').count();
  const paso1 = await candidatasDe(pagina);
  await pagina.click(conMarca('ninguna'));
  await enPaso(pagina, 2);
  const paso2 = await candidatasDe(pagina);
  const enviados = enviadosA(pagina);
  await pagina.check('[data-candidata="INC4"]');
  await pagina.fill(conMarca('problema-del-grupo'), PROBLEMA);
  await pagina.dblclick(conMarca('crear-grupo'));
  await enPaso(pagina, 3);
  const aviso = await pagina.textContent(conMarca('aviso'));
  const paso3 = await candidatasDe(pagina);
  await pagina.check('[data-candidata="INC6"]');
  await pagina.click(conMarca('terminar'));
  await pagina.waitForSelector('[data-recurrencia]', { state: 'detached' });
  await pagina.waitForSelector('[data-marca="familia"][data-issue="INC4"]', { state: 'attached' });
  assert.deepEqual([enLaPestana, soloElBoton, paso1, paso2, paso3, enviados, aviso, await pagina.locator('[data-nodo]').count(), errores], [
    1, true,
    ['INC2', 'INC8'], ['INC4'], ['INC6', 'INC7'],
    [['group', { children: ['INC4'], problem: PROBLEMA }], ['background', { parents: ['INC6'] }]],
    'Grupo creado con INC4 de padre, en la mesa de Lola Pérez. Falta establecer la relación en Remedy: INC5 como hija de INC4.', 0, [],
  ]);
});

test('Buscar recurrencia: vincular a un grupo con doble clic lo hace una sola vez y cierra el asistente', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_BUSCA, entorno: conFoto, cogidas: COGIDAS });
  await abrirElAsistente(pagina);
  const enviados = enviadosA(pagina);
  await pagina.check('[data-candidata="INC2"]');
  await pagina.dblclick(conMarca('vincular'));
  await pagina.waitForSelector('[data-recurrencia]', { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  assert.deepEqual([enviados, errores], [[['join', { parent: 'INC2' }]], []]);
});

test('Buscar recurrencia: desde la serie de pasos se vuelve a los grupos y al grupo nuevo con lo marcado, sin guardar nada', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_BUSCA, entorno: conFoto, cogidas: COGIDAS });
  await abrirElAsistente(pagina);
  const enviados = enviadosA(pagina);
  await pagina.click(conMarca('ninguna'));
  await enPaso(pagina, 2);
  await pagina.check('[data-candidata="INC4"]');
  await pagina.click('[data-recurrencia] li[data-ir-a-paso="1"]');
  await enPaso(pagina, 1);
  const enElUno = await candidatasDe(pagina);
  await pagina.click('[data-recurrencia] li[data-ir-a-paso="2"]');
  await enPaso(pagina, 2);
  assert.deepEqual([enElUno, await pagina.isChecked('[data-candidata="INC4"]'), enviados, errores], [['INC2', 'INC8'], true, [], []]);
});
