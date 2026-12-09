import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto } from './ayudantes-e2e.js';
import { COGIDA, QUIEN_MIRA } from './constantes-e2e.js';

test('Jira resuelto: la mía ofrece establecer el diagnóstico (sin Jira, sin detalle) y lo guarda', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto, cogidas: [COGIDA] });
  await pagina.click('[data-id="INC1"]');
  await pagina.click('[data-act="diagnose"]');
  await pagina.waitForSelector(conMarca('sin-jira'));
  await pagina.fill(conMarca('lo-que-se-escribe'), 'Era la red');
  await pagina.click(conMarca('hacerlo'));
  await pagina.waitForSelector(conMarca('ventana-del-jira-resuelto'), { state: 'detached' });
  assert.deepEqual([await pagina.isVisible('[data-act="reopen"]'), errores], [true, []]);
});
