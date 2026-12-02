import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ESCRIBE, PIENSA, RESPONDE } from './constantes.js';

test('se ve que trabaja, que piensa y lo que va escribiendo, hasta que responde', E2E, async (t) => {
  const { pagina, errores, decir, hasta } = await abrirChat(t);
  const trabajando = pagina.locator(conMarca('trabajando'));
  const hace = pagina.locator(conMarca('lo-que-hace'));
  const escribe = pagina.locator(conMarca('lo-que-escribe'));
  await trabajando.waitFor();
  await decir(PIENSA);
  await hasta(async () => assert.equal(await hace.innerText(), 'Pensando…'));
  await hace.waitFor({ state: 'hidden' });
  await decir(ESCRIBE);
  await escribe.waitFor();
  assert.equal(await escribe.innerText(), 'Esto es');
  assert.equal(await trabajando.isVisible(), false);
  await decir(RESPONDE);
  await escribe.waitFor({ state: 'hidden' });
  assert.equal(await trabajando.isVisible(), false);
  assert.deepEqual(errores, []);
});
