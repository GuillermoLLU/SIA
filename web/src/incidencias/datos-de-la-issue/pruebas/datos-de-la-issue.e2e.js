import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { BOTON } from '../constantes.js';
import { conFoto, desplegada } from './ayudantes-e2e.js';
import { QUIEN_MIRA } from './constantes-e2e.js';

test('Datos de la issue: al abrir una issue salen desplegados, y pulsar su cabecera los pliega y los vuelve a desplegar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.waitForSelector(BOTON);
  const estados = [await desplegada(pagina)];
  await pagina.click(BOTON);
  estados.push(await desplegada(pagina));
  await pagina.click(BOTON);
  estados.push(await desplegada(pagina));
  assert.deepEqual([estados, errores], [['true', 'false', 'true'], []]);
});
