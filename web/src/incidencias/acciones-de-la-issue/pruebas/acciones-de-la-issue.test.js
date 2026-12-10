import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { apretar, clicar, fallaAlAbrir, montar } from './ayudantes.js';
import { SIN_COMPANEROS } from './constantes.js';

test('«Otras acciones» se abre y se cierra con su botón, y se cierra al pulsar fuera', async (t) => {
  const m = montar(t);
  const vistos = [m.abierto()];
  await clicar(m.de('[data-more]'));
  vistos.push(m.abierto(), m.de('[data-more]').nextElementSibling.hidden);
  await clicar(m.de('[data-more]'));
  vistos.push(m.abierto());
  await clicar(m.de('[data-more]'));
  await clicar(m.de(conMarca('fuera')));
  vistos.push(m.abierto(), m.de('[data-more]').nextElementSibling.hidden);
  assert.deepEqual(vistos, ['false', 'true', false, 'false', 'false', true]);
});

test('un doble clic en «Otras acciones» lo abre o lo cierra una sola vez: el segundo clic no cuenta', async (t) => {
  const m = montar(t);
  await clicar(m.de('[data-more]'), 1);
  await clicar(m.de('[data-more]'), 2);
  const abierto = [m.abierto(), m.de('[data-more]').nextElementSibling.hidden];
  await clicar(m.de('[data-more]'), 1);
  await clicar(m.de('[data-more]'), 2);
  assert.deepEqual([abierto, m.abierto(), m.de('[data-more]').nextElementSibling.hidden], [['true', false], 'false', true]);
});

test('apretar dentro del menú y soltar fuera, como al arrastrar, no lo cierra; apretar y soltar fuera, sí', async (t) => {
  const m = montar(t);
  await clicar(m.de('[data-more]'));
  await apretar(m.de('[data-act="contact"]'));
  await clicar(m.de(conMarca('fuera')));
  const trasArrastrar = m.abierto();
  await apretar(m.de(conMarca('fuera')));
  await clicar(m.de(conMarca('fuera')));
  assert.deepEqual([trasArrastrar, m.abierto(), m.sucesos], ['true', 'false', []]);
});

test('apretar dentro y soltar en una de sus acciones la elige y lo cierra', async (t) => {
  const m = montar(t);
  await clicar(m.de('[data-more]'));
  await apretar(m.de('[data-act="call"]'));
  await clicar(m.de('[data-act="call"]'));
  assert.deepEqual([m.abierto(), m.sucesos], ['false', [['elegida', 'call']]]);
});

test('elegir una acción del menú lo cierra y pide su ventana con el botón apagado mientras se abre', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { alAbrir: () => pendiente });
  await clicar(m.de('[data-more]'));
  await clicar(m.de('[data-act="contact"]'));
  const durante = [m.abierto(), m.de('[data-act="contact"]').disabled];
  soltar();
  await clicar(m.de(conMarca('fuera')));
  assert.deepEqual([durante, m.de('[data-act="contact"]').disabled, m.sucesos], [['false', true], false, [['elegida', 'contact']]]);
});

test('una de las principales también se pide, y Devolver no: la atiende devolver-a-la-cola', async (t) => {
  const m = montar(t);
  await clicar(m.de('[data-act="resolve"]'));
  await clicar(m.de('[data-release]'));
  assert.deepEqual(m.sucesos, [['elegida', 'resolve']]);
});

test('si la ventana no se puede abrir, avisa del fallo con su motivo y vuelve a encender el botón', async (t) => {
  const m = montar(t, { alAbrir: () => fallaAlAbrir(SIN_COMPANEROS) });
  await clicar(m.de('[data-act="escalate"]'));
  assert.deepEqual([m.sucesos, m.de('[data-act="escalate"]').disabled], [[['elegida', 'escalate'], ['fallo', SIN_COMPANEROS]], false]);
});
