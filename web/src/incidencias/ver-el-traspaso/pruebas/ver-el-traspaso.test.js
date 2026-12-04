import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dondeEsta, enfocar, lanzar, montar } from './ayudantes.js';

test('al pasar por el icono, su caja se saca encima de todo, a la vista y colocada', (t) => {
  const { el } = montar(t);
  const caja = el('caja-del-traspaso');
  lanzar(el('traspaso'), 'mouseover');
  assert.deepEqual(dondeEsta(caja), ['BODY', true, '8px', '8px']);
});

test('al salir del icono vuelve a su sitio y se esconde; salir hacia dentro del icono no la esconde', (t) => {
  const { el } = montar(t);
  const caja = el('caja-del-traspaso');
  lanzar(el('traspaso'), 'mouseover');
  lanzar(el('traspaso'), 'mouseout', el('dibujo'));
  const dentro = dondeEsta(caja)[1];
  lanzar(el('traspaso'), 'mouseout', el('fuera'));
  assert.deepEqual([dentro, dondeEsta(caja).slice(0, 2)], [true, ['traspaso', false]]);
});

test('salir de otra cosa no esconde la caja abierta', (t) => {
  const { el } = montar(t);
  lanzar(el('traspaso'), 'mouseover');
  lanzar(el('fuera'), 'mouseout', el('lista'));
  assert.equal(dondeEsta(el('caja-del-traspaso'))[1], true);
});

test('pasar por otro icono esconde la primera y enseña la suya; volver a pasar por el mismo no la mueve', (t) => {
  const { el } = montar(t);
  const primera = el('caja-del-traspaso');
  lanzar(el('traspaso'), 'mouseover');
  primera.style.top = '1px';
  lanzar(el('traspaso'), 'mouseover');
  const quieta = primera.style.top;
  lanzar(el('otro-traspaso'), 'mouseover');
  assert.deepEqual([quieta, dondeEsta(primera).slice(0, 2), dondeEsta(el('otra-caja'))[1]], ['1px', ['traspaso', false], true]);
});

test('con el teclado: al enfocar el icono se enseña y al perder el foco se esconde; perderlo otro no', (t) => {
  const { el } = montar(t);
  enfocar(el('traspaso'), 'focusin');
  const alEnfocar = dondeEsta(el('caja-del-traspaso'))[1];
  enfocar(el('fuera'), 'focusout');
  const otro = dondeEsta(el('caja-del-traspaso'))[1];
  enfocar(el('traspaso'), 'focusout');
  assert.deepEqual([alEnfocar, otro, dondeEsta(el('caja-del-traspaso'))[1]], [true, true, false]);
});

test('al desplazar cualquier lista se esconde; y la mesa también puede esconderla, aunque no haya ninguna abierta', (t) => {
  const { el, caja } = montar(t);
  caja.esconder();
  lanzar(el('traspaso'), 'mouseover');
  el('lista').dispatchEvent(new window.Event('scroll'));
  const trasDesplazar = dondeEsta(el('caja-del-traspaso')).slice(0, 2);
  lanzar(el('traspaso'), 'mouseover');
  caja.esconder();
  assert.deepEqual([trasDesplazar, dondeEsta(el('caja-del-traspaso')).slice(0, 2)], [['traspaso', false], ['traspaso', false]]);
});

test('pasar por otra cosa no enseña nada; al soltarla deja de escuchar', (t) => {
  const { el, caja } = montar(t);
  lanzar(el('fuera'), 'mouseover');
  const nada = dondeEsta(el('caja-del-traspaso'))[1];
  caja.soltar();
  lanzar(el('traspaso'), 'mouseover');
  assert.deepEqual([nada, dondeEsta(el('caja-del-traspaso'))[1]], [false, false]);
});
