import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';
import { contestaciones } from './ayudantes-e2e.js';
import { CONTESTADA, PLAN, PREGUNTA } from './constantes.js';

test('la opción pulsada llega a Copilot una vez y, contestada, se dice cuál', E2E, async (t) => {
  const { pagina, errores, decir, recibido, hasta } = await abrirChat(t);
  await decir(PREGUNTA);
  await pagina.locator(conMarca('opcion-de-copilot')).nth(1).dblclick();
  const llegadas = await contestaciones({ recibido, hasta }, 70);
  await decir(CONTESTADA);
  assert.equal(await pagina.innerText(conMarca('respuesta-dada')), 'No 😀');
  assert.deepEqual(llegadas.map(({ result }) => result), [{ answer: 'No 😀', wasFreeform: false }]);
  assert.deepEqual(errores, []);
});

test('«Ninguna» descarta las opciones', E2E, async (t) => {
  const { pagina, decir, recibido, hasta } = await abrirChat(t);
  await decir(PREGUNTA);
  await pagina.dblclick(conMarca('ninguna-opcion'));
  await pagina.locator(conMarca('contestada')).waitFor();
  assert.equal((await contestaciones({ recibido, hasta }, 70))[0].error.code, -32000);
});

test('el plan se aprueba o se rechaza una vez', E2E, async (t) => {
  const { pagina, decir, recibido, hasta } = await abrirChat(t);
  await decir(PLAN);
  await pagina.dblclick(conMarca('rechazar-el-plan'));
  await pagina.locator(conMarca('contestada')).waitFor();
  assert.deepEqual((await contestaciones({ recibido, hasta }, 71)).map(({ result }) => result), [{ approved: false }]);
});
