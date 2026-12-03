import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { AL_DIA } from '../constantes.js';
import { clicar, mesaCaida, montar } from './ayudantes.js';
import { MESA_CAIDA, SIN_PERMISO } from './constantes.js';

test('refrescar apaga el botón, mira los Jira, pone la mesa al día, lo avisa y lo vuelve a encender', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { rutas: { 'POST /api/issues/escalations/check': () => pendiente.then(() => ({ status: 200, body: { checkedAt: '2026-12-03T10:00:00.000Z' } })) } });
  await clicar(m.boton());
  assert.deepEqual([m.boton().disabled, m.llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), m.sucesos], [true, [['POST /api/issues/escalations/check', {}]], []]);
  soltar();
  await clicar(m.raiz.querySelector(conMarca('fuera')));
  assert.deepEqual([m.sucesos, m.boton().disabled], [[['al día'], ['aviso', AL_DIA]], false]);
});

test('si el bridge no deja mirarlos, avisa del fallo con su motivo, no pone la mesa al día y vuelve a encender el botón', async (t) => {
  const m = montar(t, { rutas: SIN_PERMISO });
  await clicar(m.boton());
  assert.deepEqual([m.sucesos, m.boton().disabled], [[['fallo', 'No tienes acceso a Issues.']], false]);
});

test('si la mesa no se puede volver a leer, avisa del fallo y vuelve a encender el botón', async (t) => {
  const m = montar(t, { alMirar: () => mesaCaida(MESA_CAIDA) });
  await clicar(m.boton());
  assert.deepEqual([m.sucesos, m.boton().disabled], [[['al día'], ['fallo', MESA_CAIDA]], false]);
});

test('pulsar fuera del botón no mira nada; soltar deja de escuchar la mesa', async (t) => {
  const m = montar(t);
  await clicar(m.raiz.querySelector(conMarca('fuera')));
  m.mirada.soltar();
  await clicar(m.boton());
  assert.deepEqual([m.llamadas, m.sucesos, m.boton().disabled], [[], [], false]);
});
