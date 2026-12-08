import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { AMPLIADO, AMPLIAR, DEVOLVER, DURA_LA_ENTRADA_MS, ENTRANDO } from '../constantes.js';
import { acabarTransicion, clicar, dobleClic, medir, montar, otroFotograma, panelesALaVista, pestana, pestanas, rotulo } from './ayudantes.js';
import { issue, partes } from './ayudantes-puras.js';
import { ALTO, ALTO_ENTERO } from './constantes.js';

test('al abrir una issue la pinta en Detalle y entra en cascada lo que dura su entrada', (t) => {
  const { raiz, pagina, sucesos } = montar(t);
  const al = [pagina().classList.contains(ENTRANDO)];
  t.mock.timers.tick(DURA_LA_ENTRADA_MS - 1);
  al.push(pagina().classList.contains(ENTRANDO));
  t.mock.timers.tick(1);
  al.push(pagina().classList.contains(ENTRANDO));
  assert.deepEqual([pestanas(raiz), panelesALaVista(raiz), al, sucesos], [['detail:true', 'notes:false', 'categorization:false', 'related:false'], ['detail'], [true, true, false], []]);
});

test('pulsar una pestaña enseña su panel; la de Seguimiento, además, avisa cada vez que se enseña', (t) => {
  const { raiz, sucesos } = montar(t);
  clicar(pestana(raiz, 'notes'));
  const enSeguimiento = [pestanas(raiz), panelesALaVista(raiz)];
  clicar(pestana(raiz, 'related'));
  const enRelacionadas = [pestanas(raiz), panelesALaVista(raiz)];
  clicar(pestana(raiz, 'notes'));
  clicar(pestana(raiz, 'detail'));
  assert.deepEqual([enSeguimiento, enRelacionadas, pestanas(raiz), panelesALaVista(raiz), sucesos], [
    [['detail:false', 'notes:true', 'categorization:false', 'related:false'], ['notes']],
    [['detail:false', 'notes:false', 'categorization:false', 'related:true'], ['related']],
    ['detail:true', 'notes:false', 'categorization:false', 'related:false'], ['detail'], ['seguimiento', 'seguimiento'],
  ]);
});

test('lo que se pulsa dentro de una pestaña también la elige', (t) => {
  const { raiz } = montar(t, partes({ pestanaDeSeguimiento: 'Seguimiento<span data-marca="cuantas">2</span>' }));
  clicar(raiz.querySelector(conMarca('cuantas')));
  assert.deepEqual(panelesALaVista(raiz), ['notes']);
});

test('al volver a abrir la misma issue sigue en la pestaña en que se dejó, y si es Seguimiento lo avisa; otra issue sale en Detalle', (t) => {
  const { raiz, pantalla, sucesos } = montar(t);
  clicar(pestana(raiz, 'notes'));
  pantalla.abrir(partes());
  const misma = [pestanas(raiz), panelesALaVista(raiz), [...sucesos]];
  pantalla.abrir(partes({ issue: issue({ id: 'INC2' }) }));
  assert.deepEqual([misma, pestanas(raiz), panelesALaVista(raiz), sucesos], [
    [['detail:false', 'notes:true', 'categorization:false', 'related:false'], ['notes'], ['seguimiento', 'seguimiento']],
    ['detail:true', 'notes:false', 'categorization:false', 'related:false'], ['detail'], ['seguimiento', 'seguimiento'],
  ]);
});

test('ampliar el chat recoge los datos desde su alto hasta cero, la pantalla se amplía y el botón ofrece volver', async (t) => {
  const { raiz, pagina, datos } = montar(t);
  medir(datos());
  const boton = raiz.querySelector('[data-chat-expand]');
  clicar(boton);
  const alPulsar = datos().style.maxHeight;
  await otroFotograma();
  assert.deepEqual([alPulsar, datos().style.maxHeight, pagina().classList.contains(AMPLIADO), rotulo(boton)], [`${ALTO}px`, '0px', true, [DEVOLVER, DEVOLVER]]);
});

test('devolver el chat despliega los datos hasta su alto entero y, al acabar de crecer, los deja libres; el botón vuelve a ofrecer ampliar', async (t) => {
  const { raiz, pagina, datos } = montar(t);
  medir(datos());
  const boton = raiz.querySelector('[data-chat-expand]');
  clicar(boton);
  await otroFotograma();
  clicar(boton);
  const alPulsar = [datos().style.maxHeight, pagina().classList.contains(AMPLIADO), rotulo(boton)];
  acabarTransicion(datos(), 'opacity');
  const trasOtra = datos().style.maxHeight;
  acabarTransicion(datos(), 'max-height');
  const alCrecer = datos().style.maxHeight;
  datos().style.maxHeight = '7px';
  acabarTransicion(datos(), 'max-height');
  assert.deepEqual([alPulsar, trasOtra, alCrecer, datos().style.maxHeight], [[`${ALTO_ENTERO}px`, false, [AMPLIAR, AMPLIAR]], `${ALTO_ENTERO}px`, '', '7px']);
});

test('una doble pulsación en ampliar el chat lo amplía una sola vez, y otra doble pulsación lo devuelve', (t) => {
  const { raiz, pagina, datos } = montar(t);
  medir(datos());
  const boton = raiz.querySelector('[data-chat-expand]');
  dobleClic(boton);
  const ampliado = [pagina().classList.contains(AMPLIADO), rotulo(boton)];
  dobleClic(boton);
  assert.deepEqual([ampliado, pagina().classList.contains(AMPLIADO), rotulo(boton)], [[true, [DEVOLVER, DEVOLVER]], false, [AMPLIAR, AMPLIAR]]);
});

test('Volver al panel lo avisa; pulsar fuera de las pestañas, del chat y de volver no hace nada', (t) => {
  const { raiz, pagina, sucesos } = montar(t);
  clicar(document.querySelector(conMarca('fuera')));
  clicar(raiz.querySelector(conMarca('detalle')));
  const antes = [[...sucesos], pestanas(raiz), pagina().classList.contains(AMPLIADO)];
  clicar(raiz.querySelector('[data-back]'));
  assert.deepEqual([antes, sucesos], [[[], ['detail:true', 'notes:false', 'categorization:false', 'related:false'], false], ['volver']]);
});

test('volver a entrar en la pantalla abierta la mueve otra vez lo que dura su entrada', (t) => {
  const { pantalla, pagina } = montar(t);
  t.mock.timers.tick(DURA_LA_ENTRADA_MS);
  pantalla.volverAEntrar();
  const al = [pagina().classList.contains(ENTRANDO)];
  t.mock.timers.tick(DURA_LA_ENTRADA_MS);
  assert.deepEqual([...al, pagina().classList.contains(ENTRANDO)], [true, false]);
});

test('el hueco del chat es el de la pantalla; pendiente de un tercero, no hay', (t) => {
  const { raiz, pantalla } = montar(t);
  const esElSuyo = [pantalla.huecoDelChat() === raiz.querySelector(conMarca('hueco-del-chat')), pantalla.huecoDelChat() !== null];
  pantalla.abrir(partes({ issue: issue({ status: 'PENDING' }) }));
  assert.deepEqual([esElSuyo, pantalla.huecoDelChat()], [[true, true], null]);
});

test('Categorización avisa cada vez que se enseña, también al volver a abrir la misma issue en ella', (t) => {
  const { raiz, pantalla, sucesos } = montar(t);
  clicar(pestana(raiz, 'categorization'));
  const alPulsar = [panelesALaVista(raiz), [...sucesos]];
  pantalla.abrir(partes());
  assert.deepEqual([alPulsar, panelesALaVista(raiz), sucesos], [[['categorization'], ['categorizacion']], ['categorization'], ['categorizacion', 'categorizacion']]);
});
