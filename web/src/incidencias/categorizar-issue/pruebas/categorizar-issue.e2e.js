import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto } from './ayudantes-e2e.js';
import { QUIEN_MIRA } from './constantes-e2e.js';

test('Categorización: sin Remedy, la pestaña enseña la que tiene y por qué no se puede elegir', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.click('[data-wtab="categorization"]');
  await pagina.waitForSelector(conMarca('error-de-la-categorizacion'));
  assert.deepEqual([await pagina.isVisible(conMarca('categorizacion-fija')), await pagina.isVisible(conMarca('formulario-de-categorizacion')), errores], [true, false, []]);
});
