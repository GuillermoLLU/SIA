import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { clicar, fallaAlAbrir, montar } from './ayudantes.js';
import { SIN_COMPANEROS } from './constantes.js';

test('empieza en Mías; elegir Equipo, o volver a Mías, repinta la mesa con esa tarjeta', async (t) => {
  const m = montar(t);
  const vistas = [m.elegida()];
  await clicar(m.de('[data-follow="team"]'));
  vistas.push(m.elegida());
  await clicar(m.de('[data-follow="mine"]'));
  vistas.push(m.elegida());
  assert.deepEqual([vistas, m.sucesos], [['mine', 'team', 'mine'], [['repintada'], ['repintada']]]);
});

test('«Traspasar» de una mía abre el traspaso de esa issue con el botón apagado mientras se abre', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { alAbrir: () => pendiente });
  await clicar(m.de('[data-desk-transfer]'));
  const apagado = m.de('[data-desk-transfer]').disabled;
  soltar();
  await clicar(m.de(conMarca('fuera')));
  assert.deepEqual([apagado, m.de('[data-desk-transfer]').disabled, m.sucesos], [true, false, [['traspasar', 'INC1']]]);
});

test('«Reasignar» de un escalado de otro abre la reasignación de esa issue', async (t) => {
  const m = montar(t);
  await clicar(m.de('[data-follow="team"]'));
  await clicar(m.de('[data-esc-reassign]'));
  assert.deepEqual([m.sucesos, m.de('[data-esc-reassign]').disabled], [[['repintada'], ['reasignar', 'INC1']], false]);
});

test('si no se puede abrir, avisa del fallo con su motivo y vuelve a encender el botón', async (t) => {
  const m = montar(t, { alAbrir: () => fallaAlAbrir(SIN_COMPANEROS) });
  await clicar(m.de('[data-desk-transfer]'));
  assert.deepEqual([m.sucesos, m.de('[data-desk-transfer]').disabled], [[['traspasar', 'INC1'], ['fallo', SIN_COMPANEROS]], false]);
});

test('pulsar fuera no hace nada; soltar deja de escuchar la mesa', async (t) => {
  const m = montar(t);
  await clicar(m.de(conMarca('fuera')));
  m.escalados.soltar();
  await clicar(m.de('[data-follow="team"]'));
  await clicar(m.de('[data-desk-transfer]'));
  assert.deepEqual([m.sucesos, m.elegida()], [[], 'mine']);
});
