import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { arrastrarInicial, elegirPin } from './ayudantes-e2e.js';

test('arrastrar la inicial bloquea; la primera vez se elige el PIN', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await arrastrarInicial(pagina);
  const bloqueado = pagina.waitForResponse('**/api/lock/on');
  await elegirPin(pagina, '1234', '1234');
  await bloqueado;
  assert.deepEqual(await pedir('/lock'), { hasKey: true, locked: true, len: 4 });
  assert.deepEqual(errores, []);
});

test('si falta la repetición, lo dice y no bloquea', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await arrastrarInicial(pagina);
  await elegirPin(pagina, '1234', '');
  assert.equal(await pagina.textContent(conMarca('motivo')), 'Escribe la repetición.');
  assert.deepEqual(await pedir('/lock'), { hasKey: false, locked: false, len: 4 });
  assert.deepEqual(errores, []);
});
