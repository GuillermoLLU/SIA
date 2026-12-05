import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirSeguridad, guardarPin } from './ayudantes-e2e.js';

test('en Configuración → Seguridad se elige el PIN y pasa a pedir el actual', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await abrirSeguridad(pagina);
  await guardarPin(pagina, '1234', '1234');
  await pagina.locator(conMarca('pin-actual')).waitFor();
  assert.deepEqual(await pedir('/lock'), { hasKey: true, locked: false, len: 4 });
  assert.deepEqual(errores, []);
});

test('si falta la repetición, lo dice y no se guarda', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await abrirSeguridad(pagina);
  await guardarPin(pagina, '1234', '');
  assert.equal(await pagina.textContent(conMarca('aviso-del-pin')), 'Escribe la repetición.');
  assert.deepEqual(await pedir('/lock'), { hasKey: false, locked: false, len: 4 });
  assert.deepEqual(errores, []);
});
