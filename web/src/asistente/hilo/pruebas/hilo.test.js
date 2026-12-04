import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { acabo, clicar, herramienta, ids, montar } from './ayudantes.js';
import { PROPUESTA, SIN_PEDIDOS } from './constantes.js';

const YO = { kind: 'user', id: 'u1', text: 'hola' };

test('pinta cada fila, nueva, en su sitio; al repintar deja las que no cambian, cambia las que sí con lo desplegado como estaba, reordena y quita las que sobran', (t) => {
  const { casa, hilo } = montar(t);
  hilo.pintar([YO, herramienta('t1'), PROPUESTA], SIN_PEDIDOS);
  const [mio, herramientas] = [...casa.children];
  const nuevas = [...casa.children].map((fila) => fila.className);
  herramientas.querySelector('details').open = true;
  hilo.pintar([YO, herramienta('t1'), acabo('t1', 'leído')], SIN_PEDIDOS);
  const cambiada = casa.children[1];
  const tras = [ids(casa), casa.children[0] === mio, cambiada === herramientas, cambiada.className, cambiada.querySelector('details').open];
  hilo.pintar([herramienta('t1'), acabo('t1', 'leído'), YO], SIN_PEDIDOS);
  assert.deepEqual([nuevas, tras, ids(casa)], [['cv-row cv-new', 'cv-row cv-new', 'cv-row cv-new'], [['u1', 'herramientas:t1'], true, false, 'cv-row', true], ['herramientas:t1', 'u1']]);
});

test('un clic en una fila de una tarjeta se lo pasa a su tarjeta con su fila; en una fila suya o fuera de las filas, a nadie', (t) => {
  const { casa, hilo, pulsadas } = montar(t);
  hilo.pintar([YO, PROPUESTA], SIN_PEDIDOS);
  clicar(casa.querySelector(conMarca('tarjeta')), 1);
  clicar(casa.children[0], 1);
  clicar(casa, 1);
  assert.deepEqual(pulsadas, [['tarjeta', 'p1']]);
});

test('un doble clic en el título de un desplegable, del hilo o de una tarjeta, lo abre o lo cierra una sola vez: el segundo clic no cuenta', (t) => {
  const { casa, hilo, pulsadas } = montar(t);
  hilo.pintar([herramienta('t1'), PROPUESTA], SIN_PEDIDOS);
  const titulo = casa.querySelector('[data-marca="herramienta"] > summary');
  const delHilo = [clicar(titulo, 1), clicar(titulo, 2)];
  const deLaTarjeta = [clicar(casa.querySelector(conMarca('ver-detalle')), 1), clicar(casa.querySelector(conMarca('ver-detalle')), 2)];
  const fuera = clicar(casa.querySelector(conMarca('tarjeta')), 2);
  assert.deepEqual([delHilo, deLaTarjeta, fuera, pulsadas], [[false, true], [false, true], false, [['ver-detalle', 'p1'], ['tarjeta', 'p1']]]);
});
