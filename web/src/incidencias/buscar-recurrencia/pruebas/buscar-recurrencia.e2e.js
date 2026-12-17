import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirElAsistente, candidatasDe, conFoto, conFotoYCopilot, enPaso, enviadosA } from './ayudantes-e2e.js';
import { COGIDAS, NOTA_DEL_CENTRO, PROBLEMA, QUIEN_BUSCA } from './constantes-e2e.js';

test('Buscar recurrencia en una tuya sin relaciones, que al principio solo enseña la caja + y busca dentro de la pestaña Relaciones: Ninguna, crear un grupo con doble clic una sola vez, que cuelga de la más antigua, y terminar con un antecedente, que sale en el grafo, y abre la padre', E2E, async (t) => {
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
  const paso3 = await candidatasDe(pagina);
  await pagina.check('[data-candidata="INC6"]');
  await pagina.click(conMarca('terminar'));
  await pagina.waitForSelector('[data-recurrencia]', { state: 'detached' });
  await pagina.waitForSelector('[data-marca="familia"][data-issue="INC4"] [data-nodo="INC6"]', { state: 'attached' });
  const familia = await pagina.$$eval('[data-nodo]', (nodos) => nodos.map((nodo) => [nodo.dataset.nodo, nodo.dataset.papel]));
  assert.deepEqual([enLaPestana, soloElBoton, await pagina.locator('[data-marca="familia"].is-solo').count(), paso1, paso2, paso3, enviados, familia, await pagina.locator(conMarca('buscar-relaciones')).count(), errores], [
    1, true, 0,
    ['INC2', 'INC8'], ['INC4'], ['INC6', 'INC7'],
    [['group', { children: ['INC4'], problem: PROBLEMA }], ['background', { parents: ['INC6'] }]],
    [['INC4', 'padre'], ['INC5', 'hija'], ['INC6', 'antecedente']], 0, [],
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

test('Buscar recurrencia: Ver detalle despliega en su ficha la nota de apertura del centro traducida por Copilot, sin marcarla', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_BUSCA, entorno: conFotoYCopilot, cogidas: COGIDAS });
  await abrirElAsistente(pagina);
  const ficha = pagina.locator('[data-recurrencia] [data-cuerpo="1"] [data-candidata="INC2"]').locator('xpath=ancestor::*[contains(@class, "iss-rec-item")]');
  await ficha.locator('[data-marca="ver-detalle"]').click();
  const nota = ficha.locator('[data-marca="nota-del-centro"]');
  await pagina.waitForFunction(() => {
    const traducida = document.querySelector('[data-recurrencia] [data-marca="nota-del-centro"]');
    return traducida && traducida.textContent.trim() && !traducida.querySelector('*');
  });
  assert.deepEqual([await nota.textContent(), await ficha.locator('[data-candidata="INC2"]').isChecked(), errores], [`Traducido: ${NOTA_DEL_CENTRO}`, false, []]);
});
