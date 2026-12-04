import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrancarElChat, clicar, montar } from './ayudantes.js';
import { ABIERTA } from './constantes.js';

test('pulsar una fila, o algo dentro de ella, pide su issue y, al llegar, avisa de que se abre, la pinta, monta su chat en el hueco y sube arriba del todo', async (t) => {
  const { raiz, sucesos, llega } = montar(t);
  raiz.scrollTop = 40;
  clicar(raiz, 'dentro');
  const alPulsar = [...sucesos];
  await llega();
  assert.deepEqual([alPulsar, sucesos, raiz.scrollTop], [[['pide', 'INC1']], [['pide', 'INC1'], ['al-abrir', 'INC1'], ['pinta', 'INC1'], ['chat', 'hueco', 'INC1']], 0]);
});

test('pulsar fuera de una fila no abre nada', (t) => {
  const { raiz, sucesos } = montar(t);
  clicar(raiz, 'fuera');
  assert.deepEqual(sucesos, []);
});

test('mientras se abre una issue, pulsar otra vez una fila no la vuelve a pedir; al acabar, sí', async (t) => {
  const { raiz, sucesos, llega } = montar(t);
  clicar(raiz, 'fila');
  clicar(raiz, 'fila');
  await llega();
  clicar(raiz, 'fila');
  assert.deepEqual(sucesos.filter(([que]) => que === 'pide').length, 2);
});

test('si no se puede abrir, avisa del fallo con su mensaje, no pinta nada y deja volver a pulsar', async (t) => {
  const { raiz, sucesos, falla } = montar(t);
  clicar(raiz, 'fila');
  await falla('Sin conexión con el bridge');
  clicar(raiz, 'fila');
  assert.deepEqual(sucesos, [['pide', 'INC1'], ['fallo', 'Sin conexión con el bridge'], ['pide', 'INC1']]);
});

test('abrir una issue desde fuera cierra antes el chat de la que estaba abierta', async (t) => {
  const { raiz, sucesos, apertura, llega } = montar(t);
  clicar(raiz, 'fila');
  await llega();
  sucesos.length = 0;
  const abierta = apertura.abrir('INC1');
  await llega();
  await abierta;
  assert.deepEqual(sucesos, [['pide', 'INC1'], ['al-abrir', 'INC1'], ['cierra-chat', 'INC1'], ['pinta', 'INC1'], ['chat', 'hueco', 'INC1']]);
});

test('cuando el chat arranca lo avisa', async (t) => {
  const { raiz, hueco, sucesos, llega } = montar(t);
  clicar(raiz, 'fila');
  await llega();
  arrancarElChat(hueco);
  assert.deepEqual(sucesos.at(-1), ['arranca']);
});

test('cerrar el chat lo cierra una sola vez', async (t) => {
  const { raiz, sucesos, apertura, llega } = montar(t);
  clicar(raiz, 'fila');
  await llega();
  apertura.cerrarElChat();
  apertura.cerrarElChat();
  assert.deepEqual(sucesos.filter(([que]) => que === 'cierra-chat'), [['cierra-chat', 'INC1']]);
});

test('sin hueco, como la que espera a un tercero, no hay chat que montar ni que cerrar', async (t) => {
  const { raiz, sucesos, apertura, llega } = montar(t, { conHueco: false });
  clicar(raiz, 'fila');
  await llega();
  apertura.cerrarElChat();
  assert.deepEqual(sucesos, [['pide', 'INC1'], ['al-abrir', 'INC1'], ['pinta', 'INC1']]);
});

test('al soltarla, pulsar una fila ya no abre nada', (t) => {
  const { raiz, sucesos, apertura } = montar(t);
  apertura.soltar();
  clicar(raiz, 'fila');
  assert.deepEqual(sucesos, []);
});

test('la issue abierta: ninguna hasta abrir una; al abrirla, esa, ya puesta cuando avisa de que se abre; si la siguiente no se puede abrir, sigue la que estaba', async (t) => {
  const { raiz, apertura, llega, falla } = montar(t);
  const alPrincipio = apertura.abierta();
  clicar(raiz, 'fila');
  await llega();
  clicar(raiz, 'fila');
  await falla('Sin conexión con el bridge');
  assert.deepEqual([alPrincipio, apertura.abierta()], [null, ABIERTA.issue]);
});
