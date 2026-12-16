import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirElAsistente, candidatasDe, conFoto, conGrupo, enPaso, enviadosA } from './ayudantes-e2e.js';
import { COGIDAS, PROBLEMA, QUIEN_BUSCA } from './constantes-e2e.js';

test('Buscar recurrencia en una nueva tuya, que al principio solo enseña el botón: Ninguna, crear un grupo con doble clic una sola vez, que cuelga de la más antigua, y terminar con un antecedente, que sale en el grafo, y abre la padre', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_BUSCA, entorno: conFoto, cogidas: COGIDAS });
  const soloElBoton = await abrirElAsistente(pagina);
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
  await pagina.waitForSelector(conMarca('ventana-de-la-recurrencia'), { state: 'detached' });
  await pagina.waitForSelector('[data-marca="familia"][data-issue="INC4"] [data-nodo="INC6"]', { state: 'attached' });
  const familia = await pagina.$$eval('[data-nodo]', (nodos) => nodos.map((nodo) => [nodo.dataset.nodo, nodo.dataset.papel]));
  assert.deepEqual([soloElBoton, await pagina.locator('[data-marca="familia"].is-solo').count(), paso1, paso2, paso3, enviados, familia, await pagina.locator(conMarca('buscar-recurrencia')).count(), errores], [
    true, 0,
    ['INC2', 'INC8'], ['INC4'], ['INC6'],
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
  await pagina.waitForSelector(conMarca('ventana-de-la-recurrencia'), { state: 'detached' });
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

test('Buscar recurrencia en una tuya que ya está en un grupo: el botón sale debajo del grafo, se abre en Añadir al grupo y la añadida cuelga de la padre', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_BUSCA, entorno: conGrupo, cogidas: COGIDAS });
  await pagina.click('[data-list="doing"] [data-id="INC5"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector(`${conMarca('arbol')} ~ * ${conMarca('buscar-recurrencia')}`);
  await pagina.click(conMarca('buscar-recurrencia'));
  await enPaso(pagina, 2);
  const sueltas = await candidatasDe(pagina);
  const enviados = enviadosA(pagina);
  await pagina.check('[data-candidata="INC4"]');
  await pagina.dblclick(conMarca('anadir-al-grupo'));
  await enPaso(pagina, 3);
  await pagina.waitForSelector('[data-marca="familia"][data-issue="INC5"] [data-nodo="INC4"]', { state: 'attached' });
  assert.deepEqual([sueltas, enviados, errores], [['INC4'], [['add', { children: ['INC4'] }]], []]);
});
