import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, notasEnviadas } from './ayudantes-e2e.js';
import { MENSAJE_E2E, QUIEN_CONTACTA } from './constantes-e2e.js';

test('Contactar con el centro: sin mensaje dice que falta; con él, con doble clic, lo deja una sola vez como nota pública, cierra y avisa; Escape cierra sin enviar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_CONTACTA, entorno: conFoto });
  await pagina.click('[data-id="INC1"]');
  await pagina.click('[data-more]');
  await pagina.click('[data-act="contact"]');
  await pagina.click(conMarca('enviar-al-centro'));
  await pagina.waitForSelector(`${conMarca('error-del-contacto')}:not([hidden])`);
  await pagina.fill(conMarca('mensaje-al-centro'), MENSAJE_E2E);
  assert.equal(await pagina.isHidden(conMarca('error-del-contacto')), true);
  const enviadas = notasEnviadas(pagina);
  await pagina.dblclick(conMarca('enviar-al-centro'));
  await pagina.waitForSelector(conMarca('ventana-del-contacto'), { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  await pagina.click('[data-more]');
  await pagina.click('[data-act="contact"]');
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector(conMarca('ventana-del-contacto'), { state: 'detached' });
  assert.deepEqual([enviadas, errores], [[{ body: MENSAJE_E2E, visibility: 'public' }], []]);
});
