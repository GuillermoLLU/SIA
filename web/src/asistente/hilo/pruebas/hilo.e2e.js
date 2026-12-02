import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirChat, escribir } from '../../compartido/pruebas/ayudantes-e2e.js';
import { CONTADO, DICHO, ESCRITO, MAS } from './constantes.js';

test('lo que dice Copilot va con su Markdown', E2E, async (t) => {
  const { pagina, errores, decir } = await abrirChat(t);
  await decir(DICHO);
  assert.equal(await pagina.innerHTML(conMarca('mensaje-de-copilot')), '<p><strong>hecho</strong> &lt;b&gt;x&lt;/b&gt;</p>\n');
  assert.deepEqual(errores, []);
});

test('las herramientas desplegadas lo siguen al llegar más', E2E, async (t) => {
  const { pagina, decir } = await abrirChat(t);
  const resultados = pagina.locator(conMarca('resultado-de-la-herramienta'));
  await decir(CONTADO);
  await pagina.click(conMarca('desplegar-varias'));
  await pagina.locator(conMarca('desplegar-herramienta')).nth(1).click();
  assert.equal(await resultados.innerText(), 'no <va>');
  await decir(MAS);
  await resultados.nth(1).waitFor({ state: 'attached' });
  assert.deepEqual([await resultados.nth(0).isVisible(), await resultados.nth(1).isVisible()], [false, true]);
});

test('lo que escribe la persona se ve tal como lo escribió', E2E, async (t) => {
  const { pagina, hasta } = await abrirChat(t);
  await escribir(pagina, ESCRITO);
  await hasta(async () => assert.equal(await pagina.locator(conMarca('mensaje-mio')).count(), 2));
  assert.equal(await pagina.locator(conMarca('mensaje-mio')).nth(1).textContent(), ESCRITO.trim());
});
