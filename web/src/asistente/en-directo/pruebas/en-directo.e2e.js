import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ESCRIBE, PIENSA, RESPONDE } from './constantes.js';

test('se ve que trabaja hasta que responde', E2E, async (t) => {
  const { pagina, errores, decir } = await abrirChat(t);
  const trabajando = pagina.locator(conMarca('trabajando'));
  await trabajando.waitFor();
  await decir(RESPONDE);
  await trabajando.waitFor({ state: 'hidden' });
  assert.deepEqual(errores, []);
});

test('se ve que piensa, y deja de verse si calla', E2E, async (t) => {
  const { pagina, decir, hasta } = await abrirChat(t);
  const hace = pagina.locator(conMarca('lo-que-hace'));
  await decir(PIENSA);
  await hasta(async () => assert.equal(await hace.innerText(), 'Pensando…'));
  await hace.waitFor({ state: 'hidden' });
});

test('se ve lo que va escribiendo hasta que responde', E2E, async (t) => {
  const { pagina, decir } = await abrirChat(t);
  const escribe = pagina.locator(conMarca('lo-que-escribe'));
  await decir(ESCRIBE);
  await escribe.waitFor();
  assert.equal(await escribe.innerText(), 'Esto es');
  await decir(RESPONDE);
  await escribe.waitFor({ state: 'hidden' });
});
