import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirLaIssue, ampliada, conFoto, panelesALaVista } from './ayudantes-e2e.js';
import { FILA, QUIEN_MIRA } from './constantes-e2e.js';

test('Pantalla de trabajo: cada pestaña enseña su panel y, al volver al panel y abrir otra vez la issue, sigue en la que se dejó', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await abrirLaIssue(pagina);
  const alAbrir = await panelesALaVista(pagina);
  await pagina.click('[data-wtab="notes"]');
  const enSeguimiento = await panelesALaVista(pagina);
  await pagina.click('[data-back]');
  await pagina.waitForSelector(FILA);
  await abrirLaIssue(pagina);
  assert.deepEqual([alAbrir, enSeguimiento, await panelesALaVista(pagina), errores], [['detail'], ['notes'], ['notes'], []]);
});

test('Pantalla de trabajo: ampliar el chat amplía la pantalla y pulsarlo otra vez la devuelve', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await abrirLaIssue(pagina);
  await pagina.click('[data-chat-expand]');
  const alAmpliar = await ampliada(pagina);
  await pagina.click('[data-chat-expand]');
  assert.deepEqual([alAmpliar, await ampliada(pagina), errores], [true, false, []]);
});
