import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirResolver, borradorCuando, contar, escribirYSeguir, ponerFoto } from './ayudantes-e2e.js';
import { NOTA_E2E, PREGUNTA_E2E, QUIEN_RESUELVE } from './constantes.js';

test('Resolver una issue mía de la mesa: los cuatro textos, la categoría de cierre elegida en el informe y, con doble clic, se resuelve una sola vez', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: QUIEN_RESUELVE, entorno: ponerFoto });
  await abrirResolver(pagina);
  await escribirYSeguir(pagina, 'note', NOTA_E2E);
  for (const campo of ['what', 'how', 'prevent']) await escribirYSeguir(pagina, campo, PREGUNTA_E2E);
  await pagina.click('[data-generate]');
  await pagina.locator('[data-cats] .rv-ed-note', { hasText: 'Elige la categoría de cierre' }).waitFor();
  await pagina.click('[data-cat-search]');
  await pagina.click('[data-pick-opt="usuarios"]');
  assert.equal(await pagina.inputValue('[data-cat-search]'), 'Usuarios');
  assert.equal((await borradorCuando(pedir, (borrador) => borrador?.category === 'usuarios'))?.step, 5);
  await pagina.click('[data-generate]');
  await pagina.waitForSelector('[data-confirm-send]:not([hidden])', { timeout: 15_000 });
  const enviados = contar(pagina, 'POST', '/issues/INC1/resolve');
  await pagina.dblclick('[data-confirm-send]');
  await pagina.waitForSelector('[data-act-form="resolve"]', { state: 'detached', timeout: 15_000 });
  assert.deepEqual(enviados.map(({ category, note, what, lang }) => ({ category, note, what, lang })), [{ category: 'usuarios', note: NOTA_E2E, what: PREGUNTA_E2E, lang: 'es' }]);
  assert.equal((await pedir('/issues/INC1/resolve')).draft, null);
  assert.deepEqual(errores, []);
});
