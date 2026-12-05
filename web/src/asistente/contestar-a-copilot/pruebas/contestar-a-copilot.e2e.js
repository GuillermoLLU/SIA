import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';
import { contestaciones } from './ayudantes-e2e.js';
import { CONTESTADA, PLAN, PREGUNTA } from './constantes.js';

test('la opción pulsada llega a Copilot una vez', E2E, async (t) => {
  const { pagina, errores, decir, recibido, hasta } = await abrirChat(t);
  await decir(PREGUNTA);
  await pagina.locator(conMarca('opcion-de-copilot')).nth(1).dblclick();
  assert.deepEqual((await contestaciones({ recibido, hasta }, 70)).map(({ result }) => result), [{ answer: 'No 😀', wasFreeform: false }]);
  assert.deepEqual(errores, []);
});

test('contestada, se dice la respuesta', E2E, async (t) => {
  const { pagina, decir } = await abrirChat(t);
  await decir([...PREGUNTA, ...CONTESTADA]);
  assert.equal(await pagina.innerText(conMarca('respuesta-dada')), 'No 😀');
});

test('«Ninguna» descarta las opciones', E2E, async (t) => {
  const { pagina, decir, recibido, hasta } = await abrirChat(t);
  await decir(PREGUNTA);
  await pagina.dblclick(conMarca('ninguna-opcion'));
  await pagina.locator(conMarca('contestada')).waitFor();
  assert.equal((await contestaciones({ recibido, hasta }, 70))[0].error.code, -32000);
});

for (const [marca, aprobado] of [['aprobar-el-plan', true], ['rechazar-el-plan', false]]) {
  test(`${marca} le llega a Copilot una vez`, E2E, async (t) => {
    const { pagina, decir, recibido, hasta } = await abrirChat(t);
    await decir(PLAN);
    await pagina.dblclick(conMarca(marca));
    await pagina.locator(conMarca('contestada')).waitFor();
    assert.deepEqual((await contestaciones({ recibido, hasta }, 71)).map(({ result }) => result.approved), [aprobado]);
  });
}
