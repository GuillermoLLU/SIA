import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { ponerFoto, resolverLaAbierta } from './ayudantes-e2e.js';
import { QUIEN_RESUELVE } from './constantes-e2e.js';

test('Seguir por las hijas: al resolver la padre pregunta y, si sigue, abre su hija y su Resolver sin volver a la mesa; las de otro se saltan', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_RESUELVE, entorno: ponerFoto });
  await pagina.click('[data-id="INC1"]');
  await resolverLaAbierta(pagina);
  await pagina.waitForSelector(`${conMarca('hijas-por-resolver')}`);
  const saltadas = await pagina.locator(conMarca('hijas-saltadas')).count();
  await pagina.dblclick(conMarca('aceptar'));
  await pagina.waitForSelector('[data-act-form="resolve"] [data-ed="note"]');
  await pagina.keyboard.press('Escape');
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector('[data-marca="familia"][data-issue="INC2"]', { state: 'attached' });
  assert.deepEqual([saltadas, await pagina.locator(conMarca('la-mesa')).count(), errores], [1, 0, []]);
});
