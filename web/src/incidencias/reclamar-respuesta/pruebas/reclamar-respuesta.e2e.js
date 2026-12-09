import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, reclamacionesEnviadas } from './ayudantes-e2e.js';
import { QUIEN_RECLAMA, RECLAMACION_E2E } from './constantes-e2e.js';

test('Reclamar respuesta a una issue pendiente del proveedor: trae el mensaje de serie; sin decir qué dice que falta; con ello, con doble clic, deja la reclamación una sola vez, cierra y avisa; Escape cierra sin reclamar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_RECLAMA, entorno: conFoto });
  await pagina.click('[data-id="INC1"]');
  await pagina.click('[data-act="chase"]');
  assert.match(await pagina.inputValue(conMarca('lo-que-se-reclama')), /^Hola,\n\n¿Hay alguna novedad/);
  await pagina.fill(conMarca('lo-que-se-reclama'), '');
  await pagina.click(conMarca('reclamar'));
  await pagina.waitForSelector(`${conMarca('error-de-la-reclamacion')}:not([hidden])`);
  await pagina.fill(conMarca('lo-que-se-reclama'), RECLAMACION_E2E);
  assert.equal(await pagina.isHidden(conMarca('error-de-la-reclamacion')), true);
  const enviadas = reclamacionesEnviadas(pagina);
  await pagina.dblclick(conMarca('reclamar'));
  await pagina.waitForSelector(conMarca('ventana-de-la-reclamacion'), { state: 'detached' });
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  await pagina.click('[data-act="chase"]');
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector(conMarca('ventana-de-la-reclamacion'), { state: 'detached' });
  assert.deepEqual([enviadas, errores], [[{ note: `Reclamado a Proveedor: ${RECLAMACION_E2E}`, message: RECLAMACION_E2E }], []]);
});
