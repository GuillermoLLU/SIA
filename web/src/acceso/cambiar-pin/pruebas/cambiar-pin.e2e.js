import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E } from '../../compartido/pruebas/constantes.js';
import { abrirSeguridad, guardarPin } from './ayudantes-e2e.js';

test('en Configuración → Seguridad se elige el PIN', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await abrirSeguridad(pagina);
  await guardarPin(pagina, '1234', '1234');
  await pagina.getByText('PIN de bloqueo guardado').waitFor();
  await pagina.getByRole('button', { name: 'Cambiar PIN' }).waitFor();
  assert.deepEqual(await pedir('/lock'), { hasKey: true, locked: false, len: 4 });
  assert.deepEqual(errores, []);
});

test('con los dos PIN distintos no se guarda y lo dice', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await abrirSeguridad(pagina);
  await guardarPin(pagina, '1234', '1235');
  await pagina.locator('#lock-status', { hasText: 'Los dos PIN no coinciden.' }).waitFor();
  assert.deepEqual(await pedir('/lock'), { hasKey: false, locked: false, len: 4 });
  assert.deepEqual(errores, []);
});
