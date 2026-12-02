import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { arrastrarInicial, elegirPin } from './ayudantes-e2e.js';

test('arrastrar la inicial bloquea; la primera vez se elige el PIN', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await pagina.waitForSelector('.top-ini');
  await arrastrarInicial(pagina);
  await pagina.waitForSelector('#lock-dlg-1');
  assert.equal(await pagina.evaluate(() => document.activeElement.id), 'lock-dlg-1');
  await elegirPin(pagina, '1234', '1234');
  await pagina.waitForSelector('#lock-gate #lock-key');
  assert.deepEqual(await pedir('/lock'), { hasKey: true, locked: true, len: 4 });
  assert.deepEqual(errores, []);
});

test('si los dos PIN no coinciden, lo dice y no bloquea', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await pagina.waitForSelector('.top-ini');
  await arrastrarInicial(pagina);
  await pagina.waitForSelector('#lock-dlg-1');
  await elegirPin(pagina, '1234', '1235');
  await pagina.getByText('Los dos PIN no coinciden.').waitFor();
  assert.equal(await pagina.locator('#lock-gate').count(), 0);
  assert.deepEqual(await pedir('/lock'), { hasKey: false, locked: false, len: 4 });
  assert.deepEqual(errores, []);
});
